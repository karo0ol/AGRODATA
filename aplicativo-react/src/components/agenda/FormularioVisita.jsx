// FormularioVisita: programar o editar una visita o seguimiento (M3 · SYS-FR-026, 104 a 108, 111, 132, 142, 148).
//
// PROPS: visita (para editar), clienteId / prospectoId (fijos, opcional), fechaInicial, onCerrar, onGuardado
//
// Las reglas viven en dominio/visitas.js. Aquí solo se muestran:
//   - Errores (bloquean): fecha pasada, cliente inactivo, misma fecha y hora del mismo cliente.
//   - Advertencias (se pueden confirmar): menos de 60 min, otro cliente a la misma hora, congreso/vacaciones esa semana,
//     mismo cliente el mismo día sin hora.
// Las visitas pueden ser de un cliente o de un PROSPECTO (SYS-FR-132). La hora es opcional.

import { useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Boton from '../ui/Boton.jsx';
import CampoTexto from '../ui/CampoTexto.jsx';
import CampoSelect from '../ui/CampoSelect.jsx';
import AvisoPersonas from '../ui/AvisoPersonas.jsx';
import ConfirmarAdvertencias from '../ui/ConfirmarAdvertencias.jsx';
import { useDatos } from '../../hooks/useDatos.js';
import { useToast } from '../../hooks/useToast.js';
import { useGuardando } from '../../hooks/useGuardando.js';
import { OBJETIVOS_VISITA } from '../../data/catalogos.js';

export default function FormularioVisita({ visita = null, clienteId = '', prospectoId = '', fechaInicial = '', onCerrar, onGuardado }) {
  const { estado, a, hoy } = useDatos();
  const mostrarToast = useToast();
  const [guardando, protegido] = useGuardando();
  const editando = Boolean(visita);
  const fijo = Boolean(clienteId || prospectoId || visita);

  const [sujeto, setSujeto] = useState(visita ? (visita.clienteId ? `c:${visita.clienteId}` : `p:${visita.prospectoId}`) : clienteId ? `c:${clienteId}` : prospectoId ? `p:${prospectoId}` : '');
  const [tipo, setTipo] = useState(visita?.tipo ?? 'Visita');
  const [fecha, setFecha] = useState(visita?.fecha ?? fechaInicial ?? '');
  const [hora, setHora] = useState(visita?.hora ?? '');
  const [objetivo, setObjetivo] = useState(visita?.objetivo ?? '');
  const [error, setError] = useState('');
  const [advertencias, setAdvertencias] = useState(null);

  const opcionesSujeto = [
    ...estado.clientes.filter((c) => !c.anonimizadoEn && c.estado !== 'Inactivo').map((c) => ({ valor: `c:${c.id}`, texto: c.nombre })),
    ...estado.prospectos.filter((p) => !p.anonimizadoEn && !p.clienteId).map((p) => ({ valor: `p:${p.id}`, texto: `${p.nombre} (prospecto)` })),
  ].sort((x, y) => x.texto.localeCompare(y.texto, 'es'));

  const enviar = protegido(async (e, confirmado = false) => {
    e?.preventDefault?.();
    const [k, id] = sujeto.split(':');
    const datos = { clienteId: k === 'c' ? id : '', prospectoId: k === 'p' ? id : '', tipo, fecha, hora, objetivo, confirmado };
    const r = editando ? a.editarVisita({ id: visita.id, fecha, hora, objetivo, confirmado }) : a.programarVisita(datos);
    if (!r.ok) {
      if (r.requiereConfirmacion) { setAdvertencias(r.advertencias); return; }
      setError(r.error); setAdvertencias(null); return;
    }
    setAdvertencias(null);
    mostrarToast.exito(editando ? (r.dato.estado === 'Reprogramada' ? 'Visita reprogramada' : 'Visita actualizada') : 'Visita programada');
    onGuardado?.(r.dato);
    onCerrar();
  });

  return (
    <>
      <Modal titulo={editando ? 'Editar visita' : 'Programar visita'} onCerrar={onCerrar} tamano="md">
        <form onSubmit={enviar} noValidate>
          {error && <div className="form-error" role="alert">{error}</div>}
          {!fijo && <CampoSelect etiqueta="Cliente o prospecto" valor={sujeto} onChange={setSujeto} opciones={opcionesSujeto} requerido ayuda="Los clientes inactivos no aparecen: no se les programan visitas." />}
          {!editando && <CampoSelect etiqueta="Tipo" valor={tipo} onChange={setTipo} opciones={['Visita', 'Seguimiento']} placeholder={null} />}
          <div className="form-grid">
            <CampoTexto etiqueta="Fecha" tipo="date" valor={fecha} onChange={(v) => { setFecha(v); setError(''); }} min={hoy} requerido />
            <CampoTexto etiqueta="Hora (opcional)" tipo="time" valor={hora} onChange={(v) => { setHora(v); setError(''); }} />
          </div>
          <CampoTexto etiqueta="Objetivo" valor={objetivo} onChange={setObjetivo} requerido list="objetivos-visita" maxLength={200} />
          <datalist id="objetivos-visita">{OBJETIVOS_VISITA.map((o) => <option key={o} value={o} />)}</datalist>
          <AvisoPersonas />
          <div className="form-actions">
            <Boton variante="contorno" onClick={onCerrar}>Cancelar</Boton>
            <Boton type="submit" cargando={guardando}>{editando ? 'Guardar cambios' : 'Programar'}</Boton>
          </div>
        </form>
      </Modal>
      {advertencias && <ConfirmarAdvertencias advertencias={advertencias} onCancelar={() => setAdvertencias(null)} onConfirmar={(e) => enviar(e, true)} />}
    </>
  );
}
