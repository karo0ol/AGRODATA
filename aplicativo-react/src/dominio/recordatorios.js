// Recordatorios automáticos (M3 y M6 · SYS-FR-032, 040, 138).
//
//   - Actividad programada: 1 día antes de su fecha.
//   - Compromiso con fecha: 1 día antes. Compromiso solo con semana: desde el primer día de esa semana.
//   - Compra proyectada: 7 días antes del primer día del mes presupuestado y el primer día de ese mes
//     (solo los que aún no han pasado).
//
// Cada recordatorio trae DOS textos: «mensaje» (con el nombre del cliente, solo para el panel de
// la app) y «mensajeGenerico» (SIN nombres de clientes, el que se envía como notificación push,
// SYS-SEC-021).

import { DIAS_AVISO_ACTIVIDAD, DIAS_AVISO_COMPRA_PROYECTADA } from '../data/catalogos.js';
import { agregarDias, primerDiaDelMes, nombreMesDeNumero, formatearFecha } from '../utils/fechas.js';
import { fechaInicioCompromiso } from './compromisos.js';

const nombreDe = (estado, a) => {
  if (a.clienteId) return estado.clientes.find((c) => c.id === a.clienteId)?.nombre ?? 'Cliente';
  if (a.prospectoId) return estado.prospectos.find((p) => p.id === a.prospectoId)?.nombre ?? 'Prospecto';
  return '';
};

// Todos los recordatorios (sin filtrar por fecha de hoy)
export function generarRecordatorios(estado) {
  const lista = [];

  // ----- Actividades programadas -----
  for (const a of estado.actividades) {
    if (!a.fecha || (a.estado !== 'Programada' && a.estado !== 'Reprogramada')) continue;
    const nombre = nombreDe(estado, a);
    const etiqueta = a.tipo === 'Visita' ? 'visita' : a.tipo.toLowerCase();
    lista.push({
      id: `act-${a.id}`,
      tipo: 'actividad',
      origenId: a.id,
      clienteId: a.clienteId ?? null,
      fechaAviso: agregarDias(a.fecha, -DIAS_AVISO_ACTIVIDAD),
      fechaEvento: a.fecha,
      mensaje: `Mañana: ${etiqueta}${nombre ? ' · ' + nombre : ''}${a.hora ? ' a las ' + a.hora : ''}`,
      mensajeGenerico: `Tienes una ${etiqueta} programada para mañana`,
      enlace: a.clienteId ? `/clientes/${a.clienteId}` : '/agenda',
    });
  }

  // ----- Compromisos pendientes -----
  for (const c of estado.compromisos) {
    if (c.estado !== 'Pendiente') continue;
    const inicio = fechaInicioCompromiso(c);
    if (!inicio) continue;
    const nombre = estado.clientes.find((x) => x.id === c.clienteId)?.nombre ?? 'Cliente';
    const soloSemana = !c.fecha;
    lista.push({
      id: `com-${c.id}`,
      tipo: 'compromiso',
      origenId: c.id,
      clienteId: c.clienteId,
      fechaAviso: soloSemana ? inicio : agregarDias(inicio, -DIAS_AVISO_ACTIVIDAD),
      fechaEvento: soloSemana ? agregarDias(inicio, 6) : inicio,
      mensaje: soloSemana
        ? `Compromiso de la semana ${c.semana} · ${nombre}: ${c.tipo}`
        : `Mañana vence un compromiso · ${nombre}: ${c.tipo}`,
      mensajeGenerico: soloSemana ? 'Tienes un compromiso pendiente para esta semana' : 'Tienes un compromiso que vence mañana',
      enlace: `/clientes/${c.clienteId}`,
    });
  }

  // ----- Compras proyectadas (SYS-FR-138) -----
  for (const p of estado.comprasProyectadas) {
    const primerDia = primerDiaDelMes(Number(p.anio), Number(p.mes));
    const nombre = estado.clientes.find((x) => x.id === p.clienteId)?.nombre ?? 'Cliente';
    const mes = nombreMesDeNumero(Number(p.mes));
    const base = {
      tipo: 'compra',
      origenId: p.id,
      clienteId: p.clienteId,
      fechaEvento: primerDia,
      enlace: `/clientes/${p.clienteId}`,
    };
    lista.push({
      ...base,
      id: `cp7-${p.id}`,
      fechaAviso: agregarDias(primerDia, -DIAS_AVISO_COMPRA_PROYECTADA),
      mensaje: `Contacta a ${nombre}: compra proyectada para ${mes} (empieza el ${formatearFecha(primerDia)})`,
      mensajeGenerico: 'Recuerda contactar a un cliente con compra proyectada el próximo mes',
    });
    lista.push({
      ...base,
      id: `cp1-${p.id}`,
      fechaAviso: primerDia,
      mensaje: `Hoy empieza ${mes}: contacta a ${nombre} por su compra proyectada`,
      mensajeGenerico: 'Hoy empieza un mes con compra proyectada: contacta al cliente',
    });
  }
  return lista;
}

// Recordatorios que corresponde mostrar hoy: ya llegó su fecha de aviso y el evento aún no termina.
// Para una compra proyectada, si al digitarla ya pasó la fecha del aviso, no se genera (SYS-FR-138):
// por eso solo se muestran los avisos cuyo día es hoy o que llegaron después de crearse la compra.
export function recordatoriosActivos(estado, hoy) {
  return generarRecordatorios(estado)
    .filter((r) => {
      if (r.tipo === 'compra') return r.fechaAviso === hoy;      // el aviso de un mes se da ese día
      return r.fechaAviso <= hoy && r.fechaEvento >= hoy;
    })
    .filter((r) => !estado.recordatoriosLeidos?.includes(r.id))
    .sort((a, b) => a.fechaEvento.localeCompare(b.fechaEvento));
}
