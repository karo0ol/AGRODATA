// Alertas: recordatorios, clientes sin visita y calendario mensual (M3 · SYS-FR-032, 033, 081 a 085, 155, 138).
//   - Recordatorios: actividades y compromisos de mañana, compromisos de la semana, compras proyectadas.
//   - Clientes activos y nuevos sin visita (realizada o «sin registrar») hace más de 30 días.
//   - Calendario: cada tipo se distingue por color Y por texto (SYS-FR-084). Sin conexión solo están disponibles
//     el mes actual y los 2 siguientes (SYS-FR-085); los demás se ven apagados.

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, BellRing, UserX } from 'lucide-react';
import { useDatos } from '../hooks/useDatos.js';
import { useConexion } from '../hooks/useConexion.js';
import Boton from '../components/ui/Boton.jsx';
import Insignia from '../components/ui/Insignia.jsx';
import CalendarioMensual from '../components/agenda/CalendarioMensual.jsx';
import DetalleDia from '../components/agenda/DetalleDia.jsx';
import { recordatoriosActivos } from '../dominio/recordatorios.js';
import { clientesSinVisita, rangoActividadRTC, esActividadRTC } from '../dominio/visitas.js';
import { fechaInicioCompromiso } from '../dominio/compromisos.js';
import { cambiarMes, nombreMes, formatearFecha } from '../utils/fechas.js';
import { MESES_DESCARGADOS } from '../data/catalogos.js';

export default function Alertas() {
  const { estado, hoy } = useDatos();
  const { enLinea } = useConexion();
  const [{ anio, mes }, setMesVista] = useState(() => ({ anio: Number(hoy.slice(0, 4)), mes: Number(hoy.slice(5, 7)) - 1 }));
  const [dia, setDia] = useState(hoy);

  const nombreCliente = (id) => estado.clientes.find((c) => c.id === id)?.nombre || 'Cliente anonimizado';
  const nombreDe = (x) => (x.clienteId ? nombreCliente(x.clienteId) : x.prospectoId ? estado.prospectos.find((p) => p.id === x.prospectoId)?.nombre || 'Prospecto' : '');
  const recordatorios = recordatoriosActivos(estado, hoy);
  const sinVisita = clientesSinVisita(estado, hoy);

  // Eventos por día: se arman una vez por cambio de datos
  const eventosPorDia = useMemo(() => {
    const m = {};
    const poner = (fecha, e) => { (m[fecha] ??= []).push(e); };
    for (const x of estado.actividades) {
      if (x.estado === 'Cancelada' || x.estado === 'Reprogramada' && !x.fecha) continue;
      if (esActividadRTC(x)) {
        const r = rangoActividadRTC(x);
        poner(r.desde, { tipo: 'actividad', titulo: `${x.tipo}: ${x.objetivo}`, detalle: x.fecha ? '' : `Toda la semana ${x.semana}` });
        continue;
      }
      const tipoCal = x.conConflicto ? 'conflicto' : x.estado === 'Sin registrar' ? 'sinregistrar' : x.tipo === 'Visita' ? 'visita' : 'seguimiento';
      poner(x.fecha, { tipo: tipoCal, titulo: `${x.tipo} · ${nombreDe(x)}`, detalle: x.objetivo, hora: x.hora, estado: x.estado, enlace: x.clienteId ? `/clientes/${x.clienteId}` : '/prospectos' });
    }
    for (const k of estado.compromisos) {
      if (k.estado !== 'Pendiente') continue;
      const f = fechaInicioCompromiso(k); if (!f) continue;
      poner(f, { tipo: 'compromiso', titulo: `Compromiso · ${nombreCliente(k.clienteId)}`, detalle: k.fecha ? k.tipo : `${k.tipo} · semana ${k.semana}`, enlace: `/clientes/${k.clienteId}` });
    }
    return m;
  }, [estado.actividades, estado.compromisos, estado.clientes, estado.prospectos]);   // eslint-disable-line react-hooks/exhaustive-deps

  // SYS-FR-085: sin conexión solo el mes actual y los 2 siguientes
  const mesActual = Number(hoy.slice(0, 4)) * 12 + Number(hoy.slice(5, 7)) - 1;
  const indice = anio * 12 + mes;
  const disponible = enLinea || (indice >= mesActual && indice < mesActual + MESES_DESCARGADOS);

  const mover = (d) => { setMesVista(cambiarMes(anio, mes, d)); setDia(null); };

  return (
    <>
      <div className="page-head"><div><h2>Alertas</h2><div className="subtitle">Recordatorios, clientes por visitar y calendario</div></div></div>

      <div className="grid-2">
        <div className="card">
          <h3><BellRing size={16} /> Recordatorios de hoy</h3>
          {recordatorios.length === 0 && <p>No tienes recordatorios para hoy.</p>}
          {recordatorios.map((r) => <div className="visit-card" key={r.id}><div className="vc-info"><Link to={r.enlace} className="vc-name">{r.mensaje}</Link></div></div>)}
        </div>
        <div className="card">
          <h3><UserX size={16} /> Clientes sin visita en 30 días <Insignia color={sinVisita.length ? 'amarillo' : 'verde'}>{sinVisita.length}</Insignia></h3>
          {sinVisita.length === 0 && <p>Todos tus clientes activos tienen visitas recientes.</p>}
          {sinVisita.slice(0, 8).map((x) => (
            <div className="visit-card" key={x.cliente.id}>
              <div className="vc-info"><Link to={`/clientes/${x.cliente.id}`} className="vc-name">{x.cliente.nombre}</Link><div className="vc-meta">{x.ultima ? `Última visita: ${formatearFecha(x.ultima)} (hace ${x.dias} días)` : 'Sin visitas registradas'}</div></div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="dp-head" style={{ marginBottom: 8 }}>
          <h3 style={{ margin: 0, textTransform: 'capitalize' }}>{nombreMes(mes)} de {anio}</h3>
          <div style={{ display: 'flex', gap: 6 }}>
            <Boton tamano="sm" variante="contorno" icono={ChevronLeft} onClick={() => mover(-1)} aria-label="Mes anterior" />
            <Boton tamano="sm" variante="contorno" onClick={() => { setMesVista({ anio: Number(hoy.slice(0, 4)), mes: Number(hoy.slice(5, 7)) - 1 }); setDia(hoy); }}>Hoy</Boton>
            <Boton tamano="sm" variante="contorno" icono={ChevronRight} onClick={() => mover(1)} aria-label="Mes siguiente" />
          </div>
        </div>
        <div className="leyenda-cal" aria-label="Leyenda del calendario">
          <span style={{ color: '#2e7d4f' }}>Visita</span><span style={{ color: '#d49a00' }}>Compromiso</span><span style={{ color: '#7c4dcc' }}>Seguimiento / control</span>
          <span style={{ color: '#6b7280' }}>Congreso o vacaciones</span><span style={{ color: '#dc2626' }}>Sin registrar</span><span style={{ color: '#b91c1c' }}>Con conflicto</span>
        </div>
        {!disponible && <div className="banner-warn" role="status">Sin conexión solo están disponibles el mes actual y los 2 siguientes. Conéctate para ver este mes.</div>}
        <CalendarioMensual anio={anio} mes={mes} hoy={hoy} eventosPorDia={eventosPorDia} diaSeleccionado={dia} disponible={disponible} onSeleccionar={setDia} />
      </div>

      {dia && disponible && <div className="card"><DetalleDia fecha={dia} eventos={eventosPorDia[dia] ?? []} /></div>}
    </>
  );
}
