// FormularioResultadoVisita: registrar (o editar) el resultado de una visita (M3 · SYS-FR-029, 030, 109, 110, 127, 142, 156).
//
// DOS usos:
//   - <FormularioResultadoVisita actividad={visita} />     resultado de una visita YA programada (o de un control a 3/6 meses)
//   - <FormularioResultadoVisita nueva={{clienteId}} />    registrar una visita que YA ocurrió (con fecha pasada permitida)
//
// Hay UN solo resultado por visita: al editarlo se actualiza el mismo registro y se anota cuándo se modificó.
// «Sin intención de compra» permite elegir cuáles oportunidades abiertas pasan a ese estado (SYS-FR-127);
// con cualquier otro resultado las oportunidades no cambian.

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import Boton from '../ui/Boton.jsx';
import CampoTexto from '../ui/CampoTexto.jsx';
import CampoSelect from '../ui/CampoSelect.jsx';
import AvisoPersonas from '../ui/AvisoPersonas.jsx';
import ConfirmarAdvertencias from '../ui/ConfirmarAdvertencias.jsx';
import CamposCompromiso, { compromisoVacio, datosDeCompromiso } from '../compromisos/CamposCompromiso.jsx';
import { useDatos } from '../../hooks/useDatos.js';
import { useToast } from '../../hooks/useToast.js';
import { useGuardando } from '../../hooks/useGuardando.js';
import { RESULTADOS_VISITA, RESULTADO_SIN_INTENCION, OBJETIVOS_VISITA } from '../../data/catalogos.js';
import { pareceNombreDePersona } from '../../utils/texto.js';
import { formatearFecha, formatearFechaHora } from '../../utils/fechas.js';

export default function FormularioResultadoVisita({ actividad = null, nueva = null, onCerrar }) {
  const { estado, a, hoy } = useDatos();
  const mostrarToast = useToast();
  const [guardando, protegido] = useGuardando();
  const esControl = actividad?.tipo?.startsWith('Control');
  const editandoResultado = actividad?.estado === 'Realizada';

  const clienteId = actividad?.clienteId ?? nueva?.clienteId ?? '';
  const prospectoId = actividad?.prospectoId ?? nueva?.prospectoId ?? '';
  const [sujeto, setSujeto] = useState(clienteId ? `c:${clienteId}` : prospectoId ? `p:${prospectoId}` : '');
  const [fecha, setFecha] = useState(actividad?.fecha ?? hoy);
  const [hora, setHora] = useState(actividad?.hora ?? '');
  const [objetivo, setObjetivo] = useState(actividad?.objetivo ?? '');
  const [resultado, setResultado] = useState(actividad?.resultado ?? '');
  const [notas, setNotas] = useState(actividad?.notas ?? '');
  const [oportunidadesIds, setOportunidadesIds] = useState([]);
  const [compromisos, setCompromisos] = useState([]);
  const [editandoComp, setEditandoComp] = useState(null);
  const [programarProxima, setProgramarProxima] = useState(false);
  const [proxima, setProxima] = useState({ fecha: '', hora: '', objetivo: '' });
  const [error, setError] = useState('');
  const [advertencias, setAdvertencias] = useState(null);

  const cid = sujeto.startsWith('c:') ? sujeto.slice(2) : '';
  const abiertas = estado.oportunidades.filter((o) => o.clienteId === cid && o.estado === 'Abierta');
  const nombreProducto = (id) => { const p = estado.productos.find((x) => x.id === id); return p ? `${p.nombre} · ${p.presentacion}` : ''; };
  const opcionesSujeto = [
    ...estado.clientes.filter((c) => !c.anonimizadoEn).map((c) => ({ valor: `c:${c.id}`, texto: c.nombre })),
    ...estado.prospectos.filter((p) => !p.anonimizadoEn && !p.clienteId).map((p) => ({ valor: `p:${p.id}`, texto: `${p.nombre} (prospecto)` })),
  ].sort((x, y) => x.texto.localeCompare(y.texto, 'es'));

  const enviar = protegido(async (e, confirmado = false) => {
    e?.preventDefault?.();
    setError('');
    const datosResultado = {
      resultado, notas, oportunidadesIds,
      compromisos: compromisos.map(datosDeCompromiso),
      proxima: programarProxima && proxima.fecha ? proxima : null,
      confirmado,
    };
    let r;
    if (actividad) r = a.registrarResultado({ id: actividad.id, ...datosResultado });
    else {
      const [k, id] = sujeto.split(':');
      r = a.registrarVisitaRealizada({ clienteId: k === 'c' ? id : '', prospectoId: k === 'p' ? id : '', fecha, hora, objetivo, resultadoDatos: datosResultado, confirmado });
    }
    if (!r.ok) {
      if (r.requiereConfirmacion) { setAdvertencias(r.advertencias); return; }
      setError(r.error); setAdvertencias(null); return;
    }
    mostrarToast.exito(editandoResultado ? 'Resultado actualizado' : esControl ? 'Control registrado' : 'Resultado de la visita guardado');
    onCerrar();
  });

  return (
    <>
      <Modal titulo={actividad ? (esControl ? `Registrar ${actividad.tipo.toLowerCase()}` : editandoResultado ? 'Editar resultado' : 'Resultado de la visita') : 'Registrar visita ya realizada'} onCerrar={onCerrar} tamano="lg">
        <form onSubmit={enviar} noValidate>
          {error && <div className="form-error" role="alert">{error}</div>}
          {actividad && <p className="vc-meta" style={{ marginBottom: 10 }}>{actividad.tipo} · {formatearFecha(actividad.fecha)} · {actividad.objetivo}{editandoResultado && actividad.modificadoEn ? ` · modificado el ${formatearFechaHora(actividad.modificadoEn)}` : ''}</p>}
          {!actividad && (
            <>
              {!clienteId && !prospectoId && <CampoSelect etiqueta="Cliente o prospecto" valor={sujeto} onChange={setSujeto} opciones={opcionesSujeto} requerido />}
              <div className="form-grid">
                <CampoTexto etiqueta="Fecha de la visita" tipo="date" valor={fecha} onChange={setFecha} max={hoy} requerido ayuda="Puede ser una fecha pasada." />
                <CampoTexto etiqueta="Hora (opcional)" tipo="time" valor={hora} onChange={setHora} />
              </div>
              <CampoTexto etiqueta="Objetivo" valor={objetivo} onChange={setObjetivo} list="objetivos-res" maxLength={200} />
              <datalist id="objetivos-res">{OBJETIVOS_VISITA.map((o) => <option key={o} value={o} />)}</datalist>
            </>
          )}

          {!esControl && <CampoSelect etiqueta="Resultado de la visita" valor={resultado} onChange={setResultado} opciones={RESULTADOS_VISITA} requerido />}
          <CampoTexto etiqueta={esControl ? 'Resultado del control (gestión realizada)' : 'Notas'} valor={notas} onChange={setNotas} multilinea rows={3} maxLength={1000} />
          <AvisoPersonas />
          {pareceNombreDePersona(notas) && <p className="aviso-personas" role="alert">Parece que escribiste el nombre de una persona. Revisa que no sea un dato personal sin autorización.</p>}

          {resultado === RESULTADO_SIN_INTENCION && abiertas.length > 0 && (
            <div className="fld">
              <label>Oportunidades abiertas de este cliente: ¿cuáles ya no tienen intención de compra?</label>
              {abiertas.map((o) => (
                <label key={o.id} style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 400 }}>
                  <input type="checkbox" checked={oportunidadesIds.includes(o.id)} onChange={(e) => setOportunidadesIds(e.target.checked ? [...oportunidadesIds, o.id] : oportunidadesIds.filter((x) => x !== o.id))} />
                  {nombreProducto(o.productoId)} · {o.cantidad} envases
                </label>
              ))}
              <small className="vc-meta">Las que no marques siguen abiertas.</small>
            </div>
          )}

          {!esControl && (
            <>
              <div className="form-section">Compromisos acordados</div>
              {compromisos.map((k, i) => (
                <div className="visit-card" key={i}>
                  <div className="vc-info"><div className="vc-name">{k.tipo || 'Compromiso sin tipo'}</div><div className="vc-meta">{k.descripcion}</div></div>
                  <div className="vc-actions">
                    <Boton tamano="sm" variante="contorno" onClick={() => setEditandoComp(i)}>Editar</Boton>
                    <button type="button" className="icon-btn" aria-label="Quitar compromiso" onClick={() => setCompromisos(compromisos.filter((_, j) => j !== i))}><Trash2 size={15} /></button>
                  </div>
                </div>
              ))}
              {editandoComp !== null ? (
                <div className="card" style={{ background: '#fafcfb' }}>
                  <CamposCompromiso valor={compromisos[editandoComp]} onChange={(v) => setCompromisos(compromisos.map((c, j) => (j === editandoComp ? v : c)))} productos={estado.productos} hoy={hoy} conSeguimiento={false} />
                  <Boton tamano="sm" onClick={() => setEditandoComp(null)}>Listo</Boton>
                </div>
              ) : (
                <Boton tamano="sm" variante="contorno" icono={Plus} onClick={() => { setCompromisos([...compromisos, compromisoVacio(hoy)]); setEditandoComp(compromisos.length); }}>Agregar compromiso</Boton>
              )}

              <div className="form-section">Próxima actividad</div>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input type="checkbox" checked={programarProxima} onChange={(e) => setProgramarProxima(e.target.checked)} /> Programar la próxima visita o seguimiento con este cliente
              </label>
              {programarProxima && (
                <div className="form-grid" style={{ marginTop: 8 }}>
                  <CampoTexto etiqueta="Fecha" tipo="date" min={hoy} valor={proxima.fecha} onChange={(v) => setProxima({ ...proxima, fecha: v })} />
                  <CampoTexto etiqueta="Hora (opcional)" tipo="time" valor={proxima.hora} onChange={(v) => setProxima({ ...proxima, hora: v })} />
                  <CampoTexto etiqueta="Objetivo" valor={proxima.objetivo} onChange={(v) => setProxima({ ...proxima, objetivo: v })} />
                </div>
              )}
            </>
          )}

          <div className="form-actions">
            <Boton variante="contorno" onClick={onCerrar}>Cancelar</Boton>
            <Boton type="submit" cargando={guardando}>{editandoResultado ? 'Guardar cambios' : 'Guardar resultado'}</Boton>
          </div>
        </form>
      </Modal>
      {advertencias && <ConfirmarAdvertencias advertencias={advertencias} onCancelar={() => setAdvertencias(null)} onConfirmar={(e) => enviar(e, true)} />}
    </>
  );
}
