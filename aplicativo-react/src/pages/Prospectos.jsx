// Prospectos: posibles clientes (M2 · SYS-FR-021 a 025, 132, 150, 158, 159).
//   - Datos mínimos: nombre, municipio (con departamento); NIT opcional; contacto genérico; ubicación GPS; modelo de negocio y sector.
//   - Se evitan duplicados: por NIT, o por nombre + municipio si no hay NIT.
//   - Contactos y seguimientos con fecha; se pueden programar visitas a un prospecto.
//   - «Convertir en cliente» conserva datos, contactos, seguimientos y visitas. Un prospecto convertido NO se edita.

import { useState } from 'react';
import { Plus, MapPin, CalendarPlus, UserCheck, UserX, Pencil } from 'lucide-react';
import { useDatos } from '../hooks/useDatos.js';
import { useConexion } from '../hooks/useConexion.js';
import { useToast } from '../hooks/useToast.js';
import { useGuardando } from '../hooks/useGuardando.js';
import Boton from '../components/ui/Boton.jsx';
import Insignia from '../components/ui/Insignia.jsx';
import Modal from '../components/ui/Modal.jsx';
import CampoTexto from '../components/ui/CampoTexto.jsx';
import CampoSelect from '../components/ui/CampoSelect.jsx';
import AvisoPersonas from '../components/ui/AvisoPersonas.jsx';
import EstadoVacio from '../components/ui/EstadoVacio.jsx';
import FormularioCliente from '../components/clientes/FormularioCliente.jsx';
import FormularioVisita from '../components/agenda/FormularioVisita.jsx';
import { MODELOS_NEGOCIO, SECTORES } from '../data/catalogos.js';
import { NOMBRES_DEPARTAMENTOS, municipiosDe } from '../data/divipola.js';
import { obtenerUbicacion } from '../utils/dispositivo.js';
import { formatearFecha } from '../utils/fechas.js';
import { normalizarTexto } from '../utils/texto.js';

function FormularioProspecto({ prospecto = null, onCerrar }) {
  const { a } = useDatos();
  const mostrarToast = useToast();
  const [guardando, protegido] = useGuardando();
  const [f, setF] = useState({ nombre: prospecto?.nombre ?? '', nit: prospecto?.nit ?? '', telefono: prospecto?.telefono ?? '', correo: prospecto?.correo ?? '', departamento: prospecto?.departamento ?? '', municipio: prospecto?.municipio ?? '', modeloNegocio: prospecto?.modeloNegocio ?? '', sector: prospecto?.sector ?? '' });
  const [errores, setErrores] = useState({});
  const set = (k) => (v) => { setF((p) => ({ ...p, [k]: v, ...(k === 'departamento' ? { municipio: '' } : {}) })); setErrores((e) => ({ ...e, [k]: undefined })); };
  const guardar = protegido((e) => {
    e.preventDefault();
    const r = prospecto ? a.editarProspecto({ id: prospecto.id, ...f }) : a.crearProspecto(f);
    if (!r.ok) { setErrores(r.errores ?? {}); if (!r.errores) mostrarToast.error(r.error); return; }
    mostrarToast.exito(prospecto ? 'Prospecto actualizado' : 'Prospecto creado'); onCerrar();
  });
  return (
    <Modal titulo={prospecto ? 'Editar prospecto' : 'Nuevo prospecto'} onCerrar={onCerrar} tamano="md">
      <form onSubmit={guardar} noValidate>
        <CampoTexto etiqueta="Nombre del prospecto" valor={f.nombre} onChange={set('nombre')} requerido error={errores.nombre} maxLength={150} />
        <div className="form-grid">
          <CampoSelect etiqueta="Departamento" valor={f.departamento} onChange={set('departamento')} opciones={NOMBRES_DEPARTAMENTOS} requerido error={errores.departamento} />
          <CampoSelect etiqueta="Municipio" valor={f.municipio} onChange={set('municipio')} opciones={f.departamento ? municipiosDe(f.departamento) : []} requerido error={errores.municipio} disabled={!f.departamento} />
          <CampoTexto etiqueta="NIT (opcional, sin DV)" valor={f.nit} onChange={set('nit')} error={errores.nit} inputMode="numeric" />
          <CampoTexto etiqueta="Teléfono genérico de la empresa" valor={f.telefono} onChange={set('telefono')} tipo="tel" />
          <CampoTexto etiqueta="Correo genérico de la empresa" valor={f.correo} onChange={set('correo')} tipo="email" />
          <CampoSelect etiqueta="Modelo de negocio" valor={f.modeloNegocio} onChange={set('modeloNegocio')} opciones={MODELOS_NEGOCIO} />
          <CampoSelect etiqueta="Sector" valor={f.sector} onChange={set('sector')} opciones={SECTORES} />
        </div>
        <AvisoPersonas>Las personas de contacto se agregan aparte, en la ficha del prospecto.</AvisoPersonas>
        <div className="form-actions"><Boton variante="contorno" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" cargando={guardando}>{prospecto ? 'Guardar cambios' : 'Crear prospecto'}</Boton></div>
      </form>
    </Modal>
  );
}

function DetalleProspecto({ id, onCerrar, onConvertir, onVisita, onEditar }) {
  const { estado, a, anonimizarRegistro } = useDatos();
  const { requiereConexion } = useConexion();
  const mostrarToast = useToast();
  const p = estado.prospectos.find((x) => x.id === id);
  const [contacto, setContacto] = useState({ nombre: '', cargo: '', telefono: '' });
  const [nota, setNota] = useState('');
  const [fecha, setFecha] = useState('');
  if (!p) return null;
  const visitas = estado.actividades.filter((x) => x.prospectoId === id).sort((x, y) => y.fecha.localeCompare(x.fecha));
  const convertido = Boolean(p.clienteId);
  const ubicar = async () => {
    const u = await obtenerUbicacion();
    if (!u.ok) { mostrarToast.error(u.error); return; }
    a.guardarUbicacion({ tabla: 'prospectos', id, latitud: u.latitud, longitud: u.longitud }); mostrarToast.exito('Ubicación guardada');
  };
  return (
    <Modal titulo={p.nombre} onCerrar={onCerrar} tamano="lg">
      {convertido && <div className="banner-info">Este prospecto ya es cliente (convertido el {formatearFecha(p.fechaConversion)}). Sus datos se editan en la ficha del cliente.</div>}
      <p className="vc-meta">{p.municipio}, {p.departamento}{p.nit ? ` · NIT ${p.nit}${p.dv ? '-' + p.dv : ''}` : ''} · {p.modeloNegocio || 'Sin modelo de negocio'} · {p.sector || 'Sin sector'}</p>
      <p className="vc-meta">{p.telefono} {p.correo}</p>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '10px 0' }}>
        {!convertido && <Boton tamano="sm" icono={UserCheck} onClick={onConvertir}>Convertir en cliente</Boton>}
        {!convertido && <Boton tamano="sm" variante="contorno" icono={Pencil} onClick={onEditar}>Editar</Boton>}
        {!convertido && <Boton tamano="sm" variante="contorno" icono={CalendarPlus} onClick={onVisita}>Programar visita</Boton>}
        {!convertido && <Boton tamano="sm" variante="contorno" icono={MapPin} onClick={ubicar}>{p.latitud != null ? 'Reemplazar ubicación' : 'Guardar ubicación'}</Boton>}
        <Boton tamano="sm" variante="peligro" icono={UserX} onClick={async () => { if (!requiereConexion('Anonimizar un prospecto')) return; if (window.confirm('¿Anonimizar este prospecto? Se eliminan sus datos personales y no se puede deshacer.')) { await anonimizarRegistro('prospecto', id); mostrarToast('Prospecto anonimizado'); onCerrar(); } }}>Anonimizar</Boton>
      </div>

      <h4>Personas de contacto</h4>
      {p.contactos.length === 0 && <p className="vc-meta">Sin personas de contacto.</p>}
      {p.contactos.map((c) => <div className="timeline-item" key={c.id}><strong>{c.nombre}</strong> · {c.cargo} · {c.telefono}</div>)}
      {!convertido && (
        <div className="form-grid" style={{ marginTop: 8 }}>
          <CampoTexto etiqueta="Nombre" valor={contacto.nombre} onChange={(v) => setContacto({ ...contacto, nombre: v })} />
          <CampoTexto etiqueta="Cargo" valor={contacto.cargo} onChange={(v) => setContacto({ ...contacto, cargo: v })} />
          <CampoTexto etiqueta="Teléfono" tipo="tel" valor={contacto.telefono} onChange={(v) => setContacto({ ...contacto, telefono: v })} />
          <Boton tamano="sm" icono={Plus} onClick={() => { const r = a.agregarContactoProspecto({ id, ...contacto }); r.ok ? setContacto({ nombre: '', cargo: '', telefono: '' }) : mostrarToast.error(r.error); }}>Agregar contacto</Boton>
        </div>
      )}

      <h4 style={{ marginTop: 16 }}>Seguimientos</h4>
      {p.seguimientos.length === 0 && <p className="vc-meta">Sin seguimientos.</p>}
      {p.seguimientos.map((s) => <div className="timeline-item" key={s.id}><strong>{formatearFecha(s.fecha)}</strong> · {s.notas || '(texto eliminado)'}</div>)}
      {!convertido && (
        <>
          <div className="form-grid" style={{ marginTop: 8 }}>
            <CampoTexto etiqueta="Fecha (vacío = hoy)" tipo="date" valor={fecha} onChange={setFecha} />
            <CampoTexto etiqueta="Qué se habló o acordó" valor={nota} onChange={setNota} multilinea rows={2} />
          </div>
          <AvisoPersonas />
          <Boton tamano="sm" icono={Plus} onClick={() => { const r = a.agregarSeguimientoProspecto({ id, fecha, notas: nota }); r.ok ? (setNota(''), setFecha('')) : mostrarToast.error(r.error); }}>Agregar seguimiento</Boton>
        </>
      )}

      {visitas.length > 0 && <><h4 style={{ marginTop: 16 }}>Visitas</h4>{visitas.map((v) => <div className="timeline-item" key={v.id}><strong>{formatearFecha(v.fecha)}</strong> · {v.objetivo} <Insignia color="gris">{v.estado}</Insignia></div>)}</>}
    </Modal>
  );
}

export default function Prospectos() {
  const { estado, hoy } = useDatos();
  const [texto, setTexto] = useState('');
  const [form, setForm] = useState(null);       // { prospecto? }
  const [detalle, setDetalle] = useState(null);
  const [conv, setConv] = useState(null);          // { id, fecha, paso: 'fecha' | 'formulario' }
  const [visita, setVisita] = useState(null);

  const lista = estado.prospectos.filter((p) => !p.anonimizadoEn).filter((p) => !texto || normalizarTexto(p.nombre).includes(normalizarTexto(texto)) || p.nit.includes(texto.replace(/\D/g, '') || '§'))
    .sort((x, y) => Number(Boolean(x.clienteId)) - Number(Boolean(y.clienteId)) || x.nombre.localeCompare(y.nombre, 'es'));
  const prospConvertir = conv && estado.prospectos.find((p) => p.id === conv.id);

  return (
    <>
      <div className="page-head"><div><h2>Prospectos</h2><div className="subtitle">{lista.filter((p) => !p.clienteId).length} abierto(s) · {lista.filter((p) => p.clienteId).length} convertido(s)</div></div><Boton icono={Plus} onClick={() => setForm({})}>Nuevo prospecto</Boton></div>
      <div className="toolbar"><div className="toolbar-left"><input aria-label="Buscar prospecto" placeholder="Buscar por nombre o NIT…" value={texto} onChange={(e) => setTexto(e.target.value)} /></div></div>
      {lista.length === 0 ? <EstadoVacio titulo="No hay prospectos" descripcion="Crea el primero con el botón «Nuevo prospecto»." /> : (
        <div className="card" style={{ padding: 0 }}><div className="table-wrap"><table>
          <thead><tr><th>Prospecto</th><th>Municipio</th><th>Modelo / sector</th><th>Seguimientos</th><th>Estado</th></tr></thead>
          <tbody>{lista.map((p) => (
            <tr key={p.id} onClick={() => setDetalle(p.id)} style={{ cursor: 'pointer' }}>
              <td><strong>{p.nombre}</strong><div className="vc-meta">{p.nit ? `NIT ${p.nit}` : 'Sin NIT'}</div></td><td>{p.municipio}, {p.departamento}</td><td>{p.modeloNegocio || '—'} · {p.sector || '—'}</td><td>{p.seguimientos.length}</td>
              <td>{p.clienteId ? <Insignia color="morado">Convertido</Insignia> : <Insignia color="verde">Abierto</Insignia>}</td>
            </tr>))}</tbody></table></div></div>
      )}
      {form && <FormularioProspecto prospecto={form.prospecto} onCerrar={() => setForm(null)} />}
      {detalle && !form && !conv && !visita && <DetalleProspecto id={detalle} onCerrar={() => setDetalle(null)} onConvertir={() => setConv({ id: detalle, fecha: hoy, paso: 'fecha' })} onVisita={() => setVisita(detalle)} onEditar={() => setForm({ prospecto: estado.prospectos.find((p) => p.id === detalle) })} />}
      {conv?.paso === 'fecha' && (
        <Modal titulo="Fecha de conversión" onCerrar={() => setConv(null)} tamano="sm">
          <CampoTexto etiqueta="¿Cuándo se convirtió en cliente?" tipo="date" valor={conv.fecha} onChange={(v) => setConv({ ...conv, fecha: v })} max={hoy} ayuda="Hoy o una fecha anterior. De aquí se cuentan los controles a 3 y 6 meses." />
          <div className="form-actions"><Boton variante="contorno" onClick={() => setConv(null)}>Cancelar</Boton><Boton disabled={!conv.fecha} onClick={() => setConv({ ...conv, paso: 'formulario' })}>Continuar</Boton></div>
        </Modal>
      )}
      {conv?.paso === 'formulario' && prospConvertir && <FormularioCliente prospecto={prospConvertir} fechaConversion={conv.fecha} onCerrar={() => setConv(null)} onGuardado={() => setDetalle(null)} />}
      {visita && <FormularioVisita prospectoId={visita} onCerrar={() => setVisita(null)} />}
    </>
  );
}
