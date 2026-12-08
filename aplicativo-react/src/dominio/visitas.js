// Reglas de la agenda y las visitas (M3 · SYS-FR-026 a 033, 103 a 111, 117, 132, 133, 142, 148, 155).
//
// «validarVisita» devuelve DOS listas:
//   errores:      bloquean el guardado (el RTC debe corregir)
//   advertencias: el RTC puede confirmar y continuar

import { diasEntre, anioSemanaIso, numeroSemana, lunesDeSemanaIso, agregarDias } from '../utils/fechas.js';
import { TIPOS_ACTIVIDAD_RTC, DIAS_SIN_VISITA } from '../data/catalogos.js';

// Estados de una visita que «ocupan» el horario (una cancelada o reprogramada-por-otra no estorba)
const OCUPA = ['Programada', 'Realizada', 'Sin registrar', 'Reprogramada'];

export const esVisita = (a) => a.tipo === 'Visita' || a.tipo === 'Seguimiento';
export const esActividadRTC = (a) => TIPOS_ACTIVIDAD_RTC.includes(a.tipo);

const aMinutos = (hora) => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};

// Fechas (rango) que cubre una actividad del RTC: un día, o toda la semana ISO si solo tiene semana
export function rangoActividadRTC(a) {
  if (a.fecha) return { desde: a.fecha, hasta: a.fecha, semana: numeroSemana(a.fecha), anio: anioSemanaIso(a.fecha) };
  const lunes = lunesDeSemanaIso(Number(a.anio), Number(a.semana));
  return { desde: lunes, hasta: agregarDias(lunes, 6), semana: Number(a.semana), anio: Number(a.anio) };
}

/**
 * @param estado  almacén de datos
 * @param v       { id?, clienteId?, prospectoId?, fecha, hora?, realizada: boolean }
 *                realizada = true cuando se registra una visita que YA ocurrió
 * @param hoy     'AAAA-MM-DD' en Bogotá
 */
export function validarVisita(estado, v, hoy) {
  const errores = [];
  const advertencias = [];
  const { fecha, hora = '', clienteId = null, prospectoId = null } = v;

  if (!fecha) {
    errores.push('Elige la fecha de la visita.');
    return { errores, advertencias };
  }

  // SYS-FR-104: una visita pendiente no puede quedar en el pasado; una ya realizada sí
  if (!v.realizada && fecha < hoy) {
    errores.push('No se puede programar una visita con una fecha anterior a hoy. Elige hoy o una fecha futura.');
  }

  // SYS-FR-111: no se programan visitas nuevas a un cliente inactivo
  if (clienteId && !v.realizada) {
    const cliente = estado.clientes.find((c) => c.id === clienteId);
    if (cliente?.estado === 'Inactivo') {
      errores.push('Este cliente está inactivo y no se le pueden programar visitas. Cambia su estado a «Activo» si vas a retomarlo.');
    }
  }

  const otras = estado.actividades.filter((a) => a.id !== v.id && esVisita(a) && OCUPA.includes(a.estado) && a.fecha === fecha);
  const delMismo = otras.filter((a) => (clienteId ? a.clienteId === clienteId : prospectoId ? a.prospectoId === prospectoId : false));
  const deOtros = otras.filter((a) => !delMismo.includes(a));

  if (hora) {
    // SYS-FR-105: dos visitas con hora, mismo cliente, misma fecha y misma hora → bloqueo
    if (delMismo.some((a) => a.hora === hora)) {
      errores.push('Este cliente ya tiene una visita a esa misma fecha y hora. Cambia la hora o la fecha.');
    }
    // SYS-FR-106: a menos de 60 minutos de otra visita con hora del mismo cliente → advertencia
    const cercana = delMismo.find((a) => a.hora && a.hora !== hora && Math.abs(aMinutos(a.hora) - aMinutos(hora)) < 60);
    if (cercana) {
      advertencias.push(`Este cliente ya tiene otra visita a las ${cercana.hora}, a menos de 60 minutos de esta.`);
    }
    // SYS-FR-107: otro cliente a la misma fecha y hora → advertencia
    if (deOtros.some((a) => a.hora === hora)) {
      advertencias.push('Ya tienes otra visita con otro cliente a esa misma fecha y hora.');
    }
  }
  // SYS-FR-142: mismo cliente y misma fecha cuando alguna de las dos no tiene hora → advertencia
  if (delMismo.some((a) => !a.hora || !hora)) {
    advertencias.push('Este cliente ya tiene otra visita ese mismo día (alguna de las dos no tiene hora).');
  }

  // SYS-FR-108: congreso o vacaciones ese día, o en cualquier día de esa semana → advertencia
  const semana = numeroSemana(fecha);
  const anio = anioSemanaIso(fecha);
  const choque = estado.actividades.find((a) => {
    if (!esActividadRTC(a)) return false;
    const r = rangoActividadRTC(a);
    return (fecha >= r.desde && fecha <= r.hasta) || (r.semana === semana && r.anio === anio);
  });
  if (choque) {
    advertencias.push(`Esa semana tienes registrado un ${choque.tipo.toLowerCase()}${choque.objetivo ? ` («${choque.objetivo}»)` : ''}.`);
  }

  return { errores, advertencias };
}

// SYS-FR-155: una visita programada cuya fecha ya pasó, sin resultado, cancelación ni reprogramación,
// pasa a «Sin registrar» al día siguiente. Los controles y seguimientos de compromisos siguen «Programada»
// (aparecen como vencidos, SYS-FR-056).
export function aplicarTransiciones(actividades, hoy, ahora) {
  let cambio = false;
  const nuevas = actividades.map((a) => {
    if ((a.tipo === 'Visita') && (a.estado === 'Programada' || a.estado === 'Reprogramada') && a.fecha && a.fecha < hoy) {
      cambio = true;
      return { ...a, estado: 'Sin registrar', actualizadoEn: ahora, version: (a.version ?? 1) + 1 };
    }
    return a;
  });
  return cambio ? nuevas : actividades;
}

// Visitas que cuentan como «visita» para las alertas (SYS-FR-033, 102 y 155): realizadas y sin registrar
export const cuentaComoVisita = (a) => a.tipo === 'Visita' && (a.estado === 'Realizada' || a.estado === 'Sin registrar');

// Última visita de un cliente (fecha) o null
export function ultimaVisita(actividades, clienteId) {
  const fechas = actividades.filter((a) => a.clienteId === clienteId && cuentaComoVisita(a)).map((a) => a.fecha).sort();
  return fechas.length ? fechas[fechas.length - 1] : null;
}

// Clientes activos y nuevos sin visita en los últimos 30 días (SYS-FR-033)
export function clientesSinVisita(estado, hoy, dias = DIAS_SIN_VISITA) {
  return estado.clientes
    .filter((c) => !c.anonimizadoEn && (c.estado === 'Activo' || c.estado === 'Nuevo'))
    .map((c) => {
      const ultima = ultimaVisita(estado.actividades, c.id);
      return { cliente: c, ultima, dias: ultima ? diasEntre(ultima, hoy) : null };
    })
    // Más de 30 días; o «nuevo/activo» que nunca ha tenido visita y se registró hace más de 30 días
    .filter((x) => (x.dias === null ? diasEntre(x.cliente.fechaRegistro, hoy) > dias : x.dias > dias))
    .sort((a, b) => (b.dias ?? 9999) - (a.dias ?? 9999));
}

// Visitas por cliente en un período: realizadas o «sin registrar» (SYS-FR-102)
export function visitasPorCliente(actividades, desde, hasta) {
  const mapa = {};
  for (const a of actividades) {
    if (!cuentaComoVisita(a) || !a.clienteId) continue;
    if ((desde && a.fecha < desde) || (hasta && a.fecha > hasta)) continue;
    mapa[a.clienteId] = (mapa[a.clienteId] ?? 0) + 1;
  }
  return mapa;
}
