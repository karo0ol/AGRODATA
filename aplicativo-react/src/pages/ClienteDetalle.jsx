// ClienteDetalle: la ficha del cliente (M2, M3, M4, M5, M6).
// Pestañas: Resumen · Visitas · Compras · Compromisos y oportunidades · Productos (estado de uso) · Proyección · Documentos · Historial.
//   - No hay botón de eliminar: los clientes no se borran. Para atender una solicitud del titular se usa «Anonimizar» (SYS-FR-111 y 122).
//   - El indicador de autorización refleja si el documento de autorización está cargado; no bloquea nada (SYS-FR-136).

import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, MapPin, Map as MapaIcono, Plus, ShieldCheck, ShieldAlert, UserX, CheckCheck, Download } from 'lucide-react';
import { useDatos } from '../hooks/useDatos.js';
import { useConexion } from '../hooks/useConexion.js';
import { useToast } from '../hooks/useToast.js';
import Boton from '../components/ui/Boton.jsx';
import Insignia from '../components/ui/Insignia.jsx';
import Modal from '../components/ui/Modal.jsx';
import CampoTexto from '../components/ui/CampoTexto.jsx';
import CampoSelect from '../components/ui/CampoSelect.jsx';
import Tabla from '../components/ui/Tabla.jsx';
import FormularioCliente from '../components/clientes/FormularioCliente.jsx';
import MapaCliente from '../components/clientes/MapaCliente.jsx';
import DocumentosCliente from '../components/clientes/DocumentosCliente.jsx';
import UsoProductos from '../components/clientes/UsoProductos.jsx';
import ProyeccionCliente from '../components/clientes/ProyeccionCliente.jsx';
import HistorialCliente from '../components/clientes/HistorialCliente.jsx';
import FormularioVisita from '../components/agenda/FormularioVisita.jsx';
import FormularioResultadoVisita from '../components/agenda/FormularioResultadoVisita.jsx';
import FormularioCompromiso from '../components/compromisos/FormularioCompromiso.jsx';
import ResumenCumplimiento from '../components/compromisos/ResumenCumplimiento.jsx';
import FormularioOportunidad from '../components/oportunidades/FormularioOportunidad.jsx';
import { totalesVentas, resumenCantidades } from '../dominio/ventas.js';
import { frecuenciaVigente } from '../dominio/seguimiento.js';
import { filasFormatoRTC } from '../dominio/exportacion.js';
import { descargarExcel } from '../utils/excel.js';
import { obtenerUbicacion } from '../utils/dispositivo.js';
import { useAuth } from '../hooks/useAuth.js';
import { formatearFecha, formatearFechaHora } from '../utils/fechas.js';
import { formatearMoneda, SIGLA_UNIDAD } from '../utils/calculos.js';
import { ESTADOS_CLIENTE, PATRONES_COMPRA, TIPO_DOC_AUTORIZACION } from '../data/catalogos.js';

const TABS = ['Resumen', 'Visitas', 'Compras', 'Compromisos', 'Productos', 'Proyección', 'Documentos', 'Historial'];
const COLOR_ESTADO = { Nuevo: 'amarillo', Activo: 'verde', Inactivo: 'gris' };

export default function ClienteDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { estado, a, hoy, anonimizarRegistro } = useDatos();
  const { enLinea, requiereConexion } = useConexion();
  const mostrarToast = useToast();
  const cliente = estado.clientes.find((c) => c.id === id);

  const [tab, setTab] = useState('Resumen');
  const [modal, setModal] = useState(null);       // editar | mapa | visita | realizada | compromiso | oportunidad | anonimizar | descargaExcel
  const [resultado, setResultado] = useState(null);
  const [frecuencia, setFrecuencia] = useState(cliente?.frecuenciaAjustada ?? '');
  const [confirmaTexto, setConfirmaTexto] = useState('');

  const anioActual = Number(hoy.slice(0, 4));
  const ventas = useMemo(() => estado.ventas.filter((v) => v.clienteId === id), [estado.ventas, id]);

  if (!cliente) return <p>No se encontró el cliente. <Link to="/clientes">Volver a la lista</Link></p>;
  const modalDescarga = modal === 'descargaExcel' && (
    <Modal titulo="Cliente anonimizado" onCerrar={() => navigate('/clientes')} tamano="sm">
      <p>Listo. Si vuelves a importar un Excel que todavía tenga a este cliente, se volvería a crear. Descarga tu Excel actualizado, <strong>sin este cliente</strong>, para tener la versión correcta.</p>
      <div className="form-actions">
        <Boton variante="contorno" onClick={() => navigate('/clientes')}>Ahora no</Boton>
        <Boton icono={Download} onClick={() => { descargarExcel([{ nombre: 'Clientes', filas: filasFormatoRTC(estado, usuario.nombre) }], 'agrodata-excel-actualizado'); navigate('/clientes'); }}>Descargar Excel actualizado</Boton>
      </div>
    </Modal>
  );
  if (cliente.anonimizadoEn) return <><p>Este cliente fue anonimizado el {formatearFecha(cliente.anonimizadoEn)}. Sus datos personales ya no existen; sus ventas se conservan como estadística.</p><Link to="/clientes">Volver a la lista</Link>{modalDescarga}</>;

  const derivado = estado.derivados[id];
  const docs = estado.documentos.filter((d) => d.clienteId === id);
  const tipoAut = estado.catalogos.tiposDocumento.find((t) => t.nombre === TIPO_DOC_AUTORIZACION);
  const autorizado = tipoAut && docs.some((d) => d.tipoDocumentoId === tipoAut.id);
  const actividades = estado.actividades.filter((x) => x.clienteId === id).sort((x, y) => y.fecha.localeCompare(x.fecha));
  const compromisos = estado.compromisos.filter((k) => k.clienteId === id);
  const oportunidades = estado.oportunidades.filter((o) => o.clienteId === id);
  const nombreProducto = (pid) => { const p = estado.productos.find((x) => x.id === pid); return p ? `${p.nombre} · ${p.presentacion}` : '—'; };

  // SYS-FR-050 y 052: sin conexión solo se consulta el año en curso
  const ventasVisibles = enLinea ? ventas : ventas.filter((v) => v.fecha.startsWith(`${anioActual}-`));
  const ocultas = ventas.length - ventasVisibles.length;
  const totales = totalesVentas(ventasVisibles);

  const guardarUbicacion = async () => {
    if (cliente.latitud != null && !window.confirm('Este cliente ya tiene ubicación. ¿Reemplazarla por la ubicación actual del dispositivo?')) return;
    const u = await obtenerUbicacion();
    if (!u.ok) { mostrarToast.error(u.error); return; }
    a.guardarUbicacion({ id, latitud: u.latitud, longitud: u.longitud });
    mostrarToast.exito('Ubicación guardada');
  };
  const quitarUbicacion = () => { if (window.confirm('¿Eliminar la ubicación de este cliente?')) { a.guardarUbicacion({ id, latitud: null, longitud: null }); mostrarToast('Ubicación eliminada'); } };

  const anonimizar = async () => {
    if (!requiereConexion('Anonimizar un cliente')) return;
    const r = await anonimizarRegistro('cliente', id);
    if (!r.ok) { mostrarToast.error(r.error); return; }
    setModal('descargaExcel'); setConfirmaTexto('');
  };

  return (
    <>
      <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate('/clientes')}><ArrowLeft size={14} /> Clientes</button>
      <div className="ficha-head" style={{ marginTop: 12 }}>
        <div className="fh-info">
          <div className="fh-name">{cliente.nombre}</div>
          <div className="fh-meta">NIT {cliente.nit}{cliente.dv ? `-${cliente.dv}` : ''} · {cliente.tipoPersona} · {cliente.municipio}, {cliente.departamento} · Zona {cliente.zona} · {cliente.grupo}</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
            <Insignia color={COLOR_ESTADO[cliente.estado]}>{cliente.estado}</Insignia>
            <Insignia color="gris">{cliente.tipoCliente}</Insignia><Insignia color="gris">Target {cliente.target}</Insignia>
            {autorizado ? <Insignia color="verde" icono={ShieldCheck}>Autorización cargada</Insignia> : <Insignia color="amarillo" icono={ShieldAlert}>Autorización sin cargar</Insignia>}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Boton icono={Plus} onClick={() => setModal('visita')}>Programar visita</Boton>
          <Boton variante="contorno" icono={CheckCheck} onClick={() => setModal('realizada')}>Registrar visita realizada</Boton>
          <Boton variante="contorno" icono={Pencil} onClick={() => setModal('editar')}>Editar</Boton>
        </div>
      </div>

      <div className="tabs" role="tablist" style={{ margin: '14px 0' }}>
        {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      {tab === 'Resumen' && (
        <div className="grid-2">
          <div className="card">
            <h3>Datos</h3>
            <dl className="datos-lista">
              <p><strong>Unidad de negocio:</strong> {cliente.unidadNegocio || '—'}</p>
              <p><strong>Cultivos:</strong> {cliente.cultivos.join(', ') || '—'}</p>
              <p><strong>Contacto genérico:</strong> {cliente.contactoGenerico || '—'}</p>
              <p><strong>Persona de contacto:</strong> {cliente.nombreContacto ? `${cliente.nombreContacto} ${cliente.telefonoContacto}` : '—'}</p>
              <p><strong>Registrado:</strong> {formatearFecha(cliente.fechaRegistro)}</p>
              <p><strong>Estado del cliente:</strong>{' '}
                <select aria-label="Estado del cliente" value={cliente.estado} onChange={(e) => { a.cambiarEstadoCliente({ id, estado: e.target.value }); mostrarToast.exito('Estado actualizado'); }}>{ESTADOS_CLIENTE.map((s) => <option key={s}>{s}</option>)}</select></p>
            </dl>
            <h3 style={{ marginTop: 14 }}>Ubicación</h3>
            <p className="vc-meta">{cliente.latitud != null ? `Guardada el ${formatearFecha(cliente.fechaCapturaUbicacion)} (${cliente.latitud}, ${cliente.longitud})` : 'Sin ubicación guardada.'}</p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <Boton tamano="sm" icono={MapPin} onClick={guardarUbicacion}>{cliente.latitud != null ? 'Reemplazar ubicación' : 'Guardar ubicación actual'}</Boton>
              {cliente.latitud != null && <Boton tamano="sm" variante="contorno" icono={MapaIcono} onClick={() => setModal('mapa')}>Ver en el mapa</Boton>}
              {cliente.latitud != null && <Boton tamano="sm" variante="peligro" onClick={quitarUbicacion}>Eliminar</Boton>}
            </div>
          </div>
          <div className="card">
            <h3>Patrón y frecuencia de compra</h3>
            <div className="fld"><label htmlFor="patron">Patrón de compra</label>
              <select id="patron" value={cliente.patronCompra} onChange={(e) => { a.cambiarPatronCompra({ id, patron: e.target.value }); mostrarToast.exito('Patrón actualizado'); }}>{PATRONES_COMPRA.map((p) => <option key={p}>{p}</option>)}</select></div>
            <p><strong>Última compra:</strong> {derivado?.ultimaCompra ? formatearFecha(derivado.ultimaCompra) : 'Sin compras'}</p>
            <p><strong>Frecuencia calculada:</strong> {derivado?.frecuencia ? `${derivado.frecuencia} días` : 'Aún no hay (se necesitan 2 compras)'}</p>
            <div className="form-grid" style={{ alignItems: 'end' }}>
              <CampoTexto etiqueta="Frecuencia ajustada a mano (días)" tipo="number" min={1} max={730} valor={frecuencia} onChange={setFrecuencia} ayuda="Si la escribes, se usa en lugar de la calculada. Vacío = usar la calculada." />
              <Boton tamano="sm" onClick={() => { const r = a.ajustarFrecuencia({ id, dias: frecuencia }); r.ok ? mostrarToast.exito('Frecuencia guardada') : mostrarToast.error(r.error); }}>Guardar</Boton>
            </div>
            <p className="vc-meta">Frecuencia que se usa: <strong>{frecuenciaVigente(cliente, derivado) ? `${frecuenciaVigente(cliente, derivado)} días` : '—'}</strong> · tolerancia {estado.perfil.tolerancia} %</p>
            {!enLinea && <p className="vc-meta">Sin conexión se muestran los últimos valores calculados; se actualizan al sincronizar.</p>}
            <ResumenCumplimiento compromisos={compromisos} />
            <h3 style={{ marginTop: 14 }}>Datos personales</h3>
            <Boton tamano="sm" variante="peligro" icono={UserX} onClick={() => setModal('anonimizar')}>Anonimizar cliente</Boton>
          </div>
        </div>
      )}

      {tab === 'Visitas' && (
        <div className="card">
          {actividades.length === 0 && <p>Este cliente aún no tiene actividades.</p>}
          {actividades.map((x) => (
            <div className="visit-card" key={x.id}>
              <div className="vc-info"><div className="vc-name">{x.tipo} · {formatearFecha(x.fecha)}</div><div className="vc-meta">{x.objetivo}{x.resultado ? ` · Resultado: ${x.resultado}` : ''}</div>{x.notas && <div className="vc-meta">{x.notas}</div>}</div>
              <div className="vc-actions"><Insignia color={{ Realizada: 'verde', Programada: 'amarillo', Cancelada: 'gris', Reprogramada: 'morado', 'Sin registrar': 'rojo' }[x.estado]}>{x.estado}</Insignia>
                {(x.estado === 'Programada' || x.estado === 'Sin registrar' || x.estado === 'Reprogramada') && x.fecha <= hoy && <Boton tamano="sm" onClick={() => setResultado(x)}>Registrar resultado</Boton>}
                {x.estado === 'Realizada' && <Boton tamano="sm" variante="contorno" onClick={() => setResultado(x)}>Editar resultado</Boton>}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'Compras' && (
        <div className="card">
          {!enLinea && ocultas > 0 && <div className="banner-warn" role="status">Sin conexión solo se ven las compras de {anioActual}. Hay {ocultas} de años anteriores que se verán al conectarte.</div>}
          {ventas.some((v) => v.pendienteSync) && <div className="banner-info" role="status">Hay compras pendientes de sincronizar con el servidor.</div>}
          <Tabla etiqueta="Compras del cliente" filas={ventasVisibles.sort((x, y) => y.fecha.localeCompare(x.fecha))} mensajeVacio="Este cliente aún no tiene compras." columnas={[
            { clave: 'fecha', titulo: 'Fecha', render: (v) => <span className={v.anuladaEn ? 'fila-anulada' : ''}>{formatearFecha(v.fecha)}</span> },
            { clave: 'productoId', titulo: 'Producto', render: (v) => nombreProducto(v.productoId) },
            { clave: 'cantidad', titulo: 'Envases', render: (v) => `${v.cantidad} (${v.contenido ? v.cantidad * v.contenido : ''} ${SIGLA_UNIDAD[v.unidad] ?? ''})` },
            { clave: 'valorTotal', titulo: 'Valor', render: (v) => v.anuladaEn ? <Insignia color="gris">anulada {formatearFecha(v.anuladaEn)}</Insignia> : v.valorTotal == null ? <Insignia color="amarillo">sin valor</Insignia> : formatearMoneda(v.valorTotal) },
            { clave: 'sync', titulo: '', render: (v) => v.pendienteSync ? <Insignia color="amarillo">pendiente de sincronizar</Insignia> : null },
          ]} />
          <div className="tabla-totales"><span>Total: {formatearMoneda(totales.valor)}</span><span>{resumenCantidades(totales, SIGLA_UNIDAD)}</span></div>
          {totales.sinValor > 0 && <div className="leyenda">El total no incluye {totales.sinValor} venta(s) «sin valor».</div>}
        </div>
      )}

      {tab === 'Compromisos' && (
        <div className="grid-2">
          <div className="card">
            <h3>Compromisos <Boton tamano="sm" icono={Plus} onClick={() => setModal('compromiso')}>Nuevo</Boton></h3>
            {compromisos.length === 0 && <p>Sin compromisos.</p>}
            {compromisos.map((k) => <div className="visit-card" key={k.id}><div className="vc-info"><div className="vc-name">{k.tipo}</div><div className="vc-meta">{k.descripcion} · {k.fecha ? formatearFecha(k.fecha) : `semana ${k.semana}/${k.anio}`}</div></div><Insignia color={{ Pendiente: 'amarillo', Cumplido: 'verde', Incumplido: 'rojo' }[k.estado]}>{k.estado}</Insignia></div>)}
          </div>
          <div className="card">
            <h3>Oportunidades <Boton tamano="sm" icono={Plus} onClick={() => setModal('oportunidad')}>Nueva</Boton></h3>
            {oportunidades.length === 0 && <p>Sin oportunidades.</p>}
            {oportunidades.map((o) => <div className="visit-card" key={o.id}><div className="vc-info"><div className="vc-name">{nombreProducto(o.productoId)}</div><div className="vc-meta">{o.cantidad} envases</div></div><Insignia color={{ Abierta: 'verde', 'Convertida en venta': 'morado', 'En pausa': 'amarillo' }[o.estado] ?? 'gris'}>{o.estado}</Insignia></div>)}
          </div>
        </div>
      )}

      {tab === 'Productos' && <div className="card"><UsoProductos cliente={cliente} /></div>}
      {tab === 'Proyección' && <div className="card"><ProyeccionCliente cliente={cliente} /></div>}
      {tab === 'Documentos' && <div className="card"><DocumentosCliente cliente={cliente} /></div>}
      {tab === 'Historial' && <div className="card"><HistorialCliente cliente={cliente} /></div>}

      {modal === 'editar' && <FormularioCliente cliente={cliente} onCerrar={() => setModal(null)} />}
      {modal === 'mapa' && <Modal titulo={`Mapa · ${cliente.nombre}`} onCerrar={() => setModal(null)} tamano="lg"><MapaCliente cliente={cliente} /></Modal>}
      {modal === 'visita' && <FormularioVisita clienteId={id} onCerrar={() => setModal(null)} />}
      {modal === 'realizada' && <FormularioResultadoVisita nueva={{ clienteId: id }} onCerrar={() => setModal(null)} />}
      {resultado && <FormularioResultadoVisita actividad={resultado} onCerrar={() => setResultado(null)} />}
      {modal === 'compromiso' && <FormularioCompromiso clienteId={id} onCerrar={() => setModal(null)} />}
      {modal === 'oportunidad' && <FormularioOportunidad clienteId={id} onCerrar={() => setModal(null)} />}

      {modal === 'anonimizar' && (
        <Modal titulo="Anonimizar cliente" onCerrar={() => setModal(null)} tamano="md">
          <p>Se eliminarán de forma <strong>permanente</strong> el nombre, NIT, contactos, ubicación, cultivos y documentos de este cliente, y se vaciarán los textos de sus visitas y compromisos. <strong>Las ventas se conservan</strong> como estadística, sin identificarlo.</p>
          <p className="vc-meta">Solo se hace a solicitud del titular de los datos. Esta acción no se puede deshacer.</p>
          <CampoTexto etiqueta="Escribe ANONIMIZAR para confirmar" valor={confirmaTexto} onChange={setConfirmaTexto} />
          <div className="form-actions"><Boton variante="contorno" onClick={() => setModal(null)}>Cancelar</Boton><Boton variante="peligroSolido" disabled={confirmaTexto !== 'ANONIMIZAR'} onClick={anonimizar}>Anonimizar</Boton></div>
        </Modal>
      )}
    </>
  );
}
