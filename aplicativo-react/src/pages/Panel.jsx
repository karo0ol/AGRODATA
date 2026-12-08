// Panel: pantalla de inicio del RTC (M7 · SYS-FR-060, SYS-US-005). Funciona sin conexión.
// Reúne en una sola pantalla:
//   1. Próximas visitas   2. Compromisos pendientes   3. Clientes que requieren seguimiento
//   4. Actividades programadas   5. Resumen de ventas del mes
// y, arriba, los recordatorios (SYS-FR-032, 040 y 138) y los pendientes de revisar (visitas sin registrar,
// con conflicto y posibles duplicados).

import { Link } from 'react-router-dom';
import { CalendarCheck, Handshake, UserX, DollarSign, BellRing, TriangleAlert, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useDatos } from '../hooks/useDatos.js';
import { recordatoriosActivos } from '../dominio/recordatorios.js';
import { clasificarSeguimiento } from '../dominio/seguimiento.js';
import { totalesVentas } from '../dominio/ventas.js';
import { esVisita, esActividadRTC } from '../dominio/visitas.js';
import { fechaInicioCompromiso } from '../dominio/compromisos.js';
import { formatearMoneda } from '../utils/calculos.js';
import { formatearFecha, formatearHora, etiquetaRelativa } from '../utils/fechas.js';

export default function Panel() {
  const { usuario } = useAuth();
  const { estado, a, hoy } = useDatos();
  const nombreCliente = (id) => { const c = estado.clientes.find((x) => x.id === id); return !c ? 'Cliente' : c.anonimizadoEn ? 'Cliente anonimizado' : c.nombre; };
  const nombreDe = (act) => (act.clienteId ? nombreCliente(act.clienteId) : estado.prospectos.find((p) => p.id === act.prospectoId)?.nombre || 'Prospecto');

  const recordatorios = recordatoriosActivos(estado, hoy);
  const pendientesDeRevisar = {
    sinRegistrar: estado.actividades.filter((x) => x.estado === 'Sin registrar').length,
    conflictos: estado.actividades.filter((x) => x.conConflicto).length,
    duplicados: estado.clientes.filter((c) => c.posibleDuplicadoDe).length,
  };

  const proximas = estado.actividades
    .filter((x) => esVisita(x) && (x.estado === 'Programada' || x.estado === 'Reprogramada') && x.fecha >= hoy)
    .sort((x, y) => (x.fecha + x.hora).localeCompare(y.fecha + y.hora)).slice(0, 5);
  const compromisos = estado.compromisos.filter((k) => k.estado === 'Pendiente')
    .sort((x, y) => (fechaInicioCompromiso(x) ?? '').localeCompare(fechaInicioCompromiso(y) ?? '')).slice(0, 5);
  const seg = clasificarSeguimiento(estado, hoy);
  const programadas = [
    ...estado.actividades.filter((x) => (x.estado === 'Programada' || x.estado === 'Reprogramada') && x.fecha && x.fecha >= hoy)
      .map((x) => ({ id: x.id, fecha: x.fecha, titulo: `${x.tipo}${esActividadRTC(x) ? '' : ' · ' + nombreDe(x)}`, detalle: x.objetivo, clase: esActividadRTC(x) ? 'pill-gris' : x.tipo === 'Visita' ? 'pill-verde' : 'pill-morado' })),
    ...estado.compromisos.filter((k) => k.estado === 'Pendiente' && fechaInicioCompromiso(k) >= hoy)
      .map((k) => ({ id: k.id, fecha: fechaInicioCompromiso(k), titulo: `Compromiso · ${nombreCliente(k.clienteId)}`, detalle: k.tipo, clase: 'pill-amarillo' })),
  ].sort((x, y) => x.fecha.localeCompare(y.fecha)).slice(0, 6);

  const mes = hoy.slice(0, 7);
  const totales = totalesVentas(estado.ventas.filter((v) => v.fecha.startsWith(mes)));

  return (
    <>
      <div className="page-head">
        <div><h2>Hola, {usuario.nombre.split(' ')[0]}</h2><div className="subtitle">Tu resumen comercial de hoy</div></div>
      </div>

      {recordatorios.length > 0 && (
        <div className="card" role="region" aria-label="Recordatorios">
          <h3><BellRing size={16} /> Recordatorios</h3>
          {recordatorios.map((r) => (
            <div className="visit-card" key={r.id}>
              <div className="vc-info"><Link to={r.enlace} className="vc-name">{r.mensaje}</Link></div>
              <button type="button" className="icon-btn" aria-label="Marcar como leído" onClick={() => a.marcarRecordatorioLeido({ id: r.id })}><X size={15} /></button>
            </div>
          ))}
        </div>
      )}

      {(pendientesDeRevisar.sinRegistrar + pendientesDeRevisar.conflictos + pendientesDeRevisar.duplicados) > 0 && (
        <div className="banner-warn" role="status">
          <TriangleAlert size={16} aria-hidden="true" />
          <span>
            Por revisar:{' '}
            {pendientesDeRevisar.sinRegistrar > 0 && <><Link to="/agenda">{pendientesDeRevisar.sinRegistrar} visita(s) sin registrar</Link>{' · '}</>}
            {pendientesDeRevisar.conflictos > 0 && <><Link to="/agenda">{pendientesDeRevisar.conflictos} visita(s) con conflicto</Link>{' · '}</>}
            {pendientesDeRevisar.duplicados > 0 && <Link to="/clientes">{pendientesDeRevisar.duplicados} posible(s) cliente(s) duplicado(s)</Link>}
          </span>
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label"><DollarSign size={14} /> Ventas del mes</div>
          <div className="kpi-value">{formatearMoneda(totales.valor)}</div>
          <div className="kpi-delta up">{totales.cantidadVentas} venta(s){totales.sinValor > 0 ? ` · ${totales.sinValor} sin valor` : ''}</div>
        </div>
        <div className="kpi-card"><div className="kpi-label"><CalendarCheck size={14} /> Próximas visitas</div><div className="kpi-value">{proximas.length}</div></div>
        <div className="kpi-card"><div className="kpi-label"><Handshake size={14} /> Compromisos pendientes</div><div className="kpi-value">{compromisos.length}</div></div>
        <div className="kpi-card"><div className="kpi-label"><UserX size={14} /> Clientes por seguir</div><div className="kpi-value">{seg.requieren.length}</div></div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Próximas visitas <Link to="/agenda" className="pill pill-gris">Ver agenda</Link></h3>
          {proximas.length === 0 && <p>No tienes visitas programadas.</p>}
          {proximas.map((v) => (
            <div className="visit-card" key={v.id}>
              <div className="vc-info">
                <div className="vc-name">{nombreDe(v)}</div>
                <div className="vc-meta">{v.objetivo} · {etiquetaRelativa(v.fecha)} {formatearFecha(v.fecha)} {formatearHora(v.hora)}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>Compromisos pendientes <Link to="/compromisos" className="pill pill-gris">Ver todos</Link></h3>
          {compromisos.length === 0 && <p>No hay compromisos pendientes.</p>}
          {compromisos.map((k) => (
            <div className="visit-card" key={k.id}>
              <div className="vc-info">
                <div className="vc-name">{nombreCliente(k.clienteId)}</div>
                <div className="vc-meta">{k.tipo} · {k.fecha ? `para el ${formatearFecha(k.fecha)}` : `semana ${k.semana} de ${k.anio}`}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Clientes que requieren seguimiento <Link to="/seguimiento" className="pill pill-gris">Ver seguimiento</Link></h3>
        <div className="alert-strip">
          {seg.requieren.length === 0 && <p>Ningún cliente está atrasado según su frecuencia de compra.</p>}
          {seg.requieren.slice(0, 5).map((r) => (
            <Link to={`/clientes/${r.cliente.id}`} className="alert-card a-amarillo" key={r.cliente.id}>
              <div className="a-body"><div className="a-title">{r.cliente.nombre}</div><div className="a-sub">{r.motivo}</div></div>
            </Link>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Actividades programadas <Link to="/alertas" className="pill pill-gris">Ver calendario</Link></h3>
        {programadas.length === 0 && <p>No hay actividades programadas.</p>}
        {programadas.map((x) => (
          <div className="timeline-item" key={x.id}>
            <span className={`pill ${x.clase}`}>{formatearFecha(x.fecha)}</span> <strong>{x.titulo}</strong> <span className="vc-meta">{x.detalle}</span>
          </div>
        ))}
      </div>
    </>
  );
}
