// Mutaciones de la agenda: visitas, seguimientos, resultados y actividades del RTC (M3),
// y de sistema: transiciones automáticas y sincronización (M8).

import { validarVisita, aplicarTransiciones, esActividadRTC, esVisita } from '../dominio/visitas.js';
import { recalcularDerivados } from '../dominio/seguimiento.js';
import { crearCompromiso } from './mutaciones.js';
import { buscarClienteDuplicado, buscarProspectoDuplicado } from '../dominio/clientes.js';
import { RESULTADOS_VISITA, RESULTADO_SIN_INTENCION, TIPOS_ACTIVIDAD_RTC } from '../data/catalogos.js';
import { numeroSemana, anioSemanaIso } from '../utils/fechas.js';
import { fallo, exito, pendiente, semanaDe, reemplazar, tocar } from './comun.js';

const PEND_ABIERTA = ['Programada', 'Reprogramada'];

function nuevaActividad(ctx, datos) {
  return {
    id: ctx.nuevoId(), tipo: 'Visita', clienteId: null, prospectoId: null, estado: 'Programada', resultado: null, origenId: null,
    fecha: '', hora: '', objetivo: '', notas: '', fechaRealizacion: null, conConflicto: false, modificadoEn: null, compromisoId: null,
    actualizadoEn: ctx.ahora, version: 1, creadoSinConexion: !ctx.enLinea, ...datos, ...semanaDe(datos.fecha),
  };
}

// Convierte el resultado de validarVisita en la respuesta de una mutación
function revisar(estado, datos, ctx, realizada) {
  const v = validarVisita(estado, { ...datos, realizada }, ctx.hoy);
  if (v.errores.length > 0) return fallo(estado, v.errores[0], { errores: v.errores });
  if (v.advertencias.length > 0 && !datos.confirmado) return fallo(estado, v.advertencias[0], { requiereConfirmacion: true, advertencias: v.advertencias });
  return null;
}

// Cliente que pasa de «nuevo» a «activo» con su primera visita realizada (SYS-FR-012)
function activarSiEsNuevo(clientes, clienteId, ctx) {
  const c = clientes.find((x) => x.id === clienteId);
  return c && c.estado === 'Nuevo' ? reemplazar(clientes, clienteId, tocar(c, ctx, { estado: 'Activo' })) : clientes;
}

// SYS-FR-026, 030, 132: programar una visita (o seguimiento) con fecha, objetivo y hora opcional
export function programarVisita(estado, datos, ctx) {
  if (!datos.clienteId && !datos.prospectoId) return fallo(estado, 'Elige el cliente o el prospecto.');
  if (!String(datos.objetivo ?? '').trim()) return fallo(estado, 'Escribe el objetivo de la visita.');
  const bloqueo = revisar(estado, datos, ctx, false);
  if (bloqueo) return bloqueo;
  const a = nuevaActividad(ctx, {
    tipo: datos.tipo === 'Seguimiento' ? 'Seguimiento' : 'Visita', clienteId: datos.clienteId || null, prospectoId: datos.clienteId ? null : datos.prospectoId || null,
    fecha: datos.fecha, hora: datos.hora || '', objetivo: datos.objetivo.trim(), origenId: datos.origenId ?? null,
  });
  return exito({ ...estado, actividades: [...estado.actividades, a] }, { dato: a, cola: pendiente(ctx, 'actividades', a.id, 'crear') });
}

// SYS-FR-029, 104, 109: registrar una visita que YA ocurrió (con fecha pasada permitida) y su resultado
export function registrarVisitaRealizada(estado, datos, ctx) {
  if (!datos.clienteId && !datos.prospectoId) return fallo(estado, 'Elige el cliente o el prospecto.');
  if (datos.fecha > ctx.hoy) return fallo(estado, 'Una visita realizada no puede tener fecha futura. Prográmala como visita pendiente.');
  const bloqueo = revisar(estado, datos, ctx, true);
  if (bloqueo) return bloqueo;
  const a = nuevaActividad(ctx, {
    clienteId: datos.clienteId || null, prospectoId: datos.clienteId ? null : datos.prospectoId || null, fecha: datos.fecha, hora: datos.hora || '',
    objetivo: (datos.objetivo ?? '').trim() || 'Visita registrada', estado: 'Programada',
  });
  const base = { ...estado, actividades: [...estado.actividades, a] };
  const r = registrarResultado(base, { id: a.id, ...datos.resultadoDatos, confirmado: true, desdeRegistro: true }, ctx);
  return r.ok ? r : fallo(estado, r.error);
}

// SYS-FR-029, 030, 109, 110, 127: guardar (o editar) el resultado de una visita. Hay UN solo resultado
// por visita: guardar dos veces seguidas, o reintentar una sincronización, solo actualiza el mismo.
export function registrarResultado(estado, datos, ctx) {
  const a = estado.actividades.find((x) => x.id === datos.id);
  if (!a) return fallo(estado, 'No se encontró la visita.');
  const esControl = a.tipo.startsWith('Control');
  if (!esControl && !RESULTADOS_VISITA.includes(datos.resultado)) return fallo(estado, 'Elige el resultado de la visita.');
  if (!esControl && a.fecha > ctx.hoy && !datos.desdeRegistro) return fallo(estado, 'Esta visita aún no ha ocurrido: su fecha es futura. Registra el resultado cuando se realice.');

  let actual = { ...estado };
  const avisos = [];

  // Próxima visita o seguimiento (SYS-FR-030): se valida ANTES de guardar nada
  let proxima = null;
  if (datos.proxima?.fecha) {
    if (!a.clienteId && !a.prospectoId) return fallo(estado, 'Esta actividad no tiene cliente.');
    const dp = { clienteId: a.clienteId, prospectoId: a.prospectoId, fecha: datos.proxima.fecha, hora: datos.proxima.hora || '', confirmado: datos.confirmado };
    const bloqueo = revisar(estado, dp, ctx, false);
    if (bloqueo) return bloqueo;
    proxima = nuevaActividad(ctx, {
      tipo: 'Seguimiento', clienteId: a.clienteId, prospectoId: a.prospectoId, fecha: dp.fecha, hora: dp.hora, objetivo: datos.proxima.objetivo?.trim() || 'Seguimiento de la visita', origenId: a.id,
    });
  }

  const yaTeniaResultado = a.estado === 'Realizada';
  const guardada = tocar(a, ctx, {
    estado: 'Realizada', resultado: esControl ? null : datos.resultado, notas: (datos.notas ?? '').trim(),
    fechaRealizacion: a.fechaRealizacion ?? (a.fecha <= ctx.hoy ? a.fecha : ctx.hoy),
    modificadoEn: yaTeniaResultado ? ctx.ahora : a.modificadoEn,        // SYS-FR-110
    conConflicto: false,
  });
  actual.actividades = reemplazar(actual.actividades, a.id, guardada);
  if (a.clienteId) actual.clientes = activarSiEsNuevo(actual.clientes, a.clienteId, ctx);

  // SYS-FR-127: solo «sin intención de compra» cambia las oportunidades abiertas que el RTC eligió
  if (datos.resultado === RESULTADO_SIN_INTENCION && datos.oportunidadesIds?.length) {
    actual.oportunidades = actual.oportunidades.map((o) =>
      datos.oportunidadesIds.includes(o.id) && o.estado === 'Abierta' ? tocar(o, ctx, { estado: 'Sin intención de compra por ahora', actividadId: a.id }) : o);
  }

  // Compromisos acordados en la visita (SYS-FR-029)
  for (const k of datos.compromisos ?? []) {
    const r = crearCompromiso(actual, { ...k, clienteId: a.clienteId }, ctx);
    if (!r.ok) return fallo(estado, r.error);
    actual = r.estado;
  }
  if (proxima) actual.actividades = [...actual.actividades, proxima];

  actual.derivados = ctx.enLinea ? recalcularDerivados(actual, ctx.hoy) : actual.derivados;
  return exito(actual, { dato: guardada, avisos, cola: pendiente(ctx, 'actividades', a.id, yaTeniaResultado ? 'editar' : 'crear') });
}

// SYS-FR-148: editar fecha, hora y objetivo de una visita programada; cambiar la fecha la deja «reprogramada»
export function editarVisita(estado, { id, fecha, hora, objetivo, confirmado }, ctx) {
  const a = estado.actividades.find((x) => x.id === id);
  if (!a) return fallo(estado, 'No se encontró la actividad.');
  if (!PEND_ABIERTA.includes(a.estado) && a.estado !== 'Sin registrar') return fallo(estado, 'Solo se pueden editar las visitas pendientes. Para una visita realizada, edita su resultado.');
  if (!String(objetivo ?? a.objetivo).trim()) return fallo(estado, 'Escribe el objetivo de la visita.');
  const bloqueo = revisar(estado, { id, clienteId: a.clienteId, prospectoId: a.prospectoId, fecha, hora: hora || '', confirmado }, ctx, false);
  if (bloqueo) return bloqueo;
  const cambioFecha = fecha !== a.fecha;
  const nueva = tocar(a, ctx, {
    fecha, hora: hora || '', objetivo: (objetivo ?? a.objetivo).trim(), ...semanaDe(fecha),
    estado: cambioFecha ? 'Reprogramada' : a.estado === 'Sin registrar' ? 'Sin registrar' : a.estado, conConflicto: false,
  });
  return exito({ ...estado, actividades: reemplazar(estado.actividades, id, nueva) }, { dato: nueva, cola: pendiente(ctx, 'actividades', id) });
}

// SYS-FR-133: cancelar (los recordatorios de una visita cancelada se retiran solos)
export function cambiarEstadoVisita(estado, { id, estado: nuevoEstado }, ctx) {
  const a = estado.actividades.find((x) => x.id === id);
  if (!a) return fallo(estado, 'No se encontró la actividad.');
  return exito({ ...estado, actividades: reemplazar(estado.actividades, id, tocar(a, ctx, { estado: nuevoEstado })) }, { cola: pendiente(ctx, 'actividades', id) });
}

// SYS-FR-117: el RTC revisa una visita «con conflicto» y la confirma tal como está
export function confirmarConflictoVisita(estado, { id }, ctx) {
  const a = estado.actividades.find((x) => x.id === id);
  if (!a) return fallo(estado, 'No se encontró la actividad.');
  return exito({ ...estado, actividades: reemplazar(estado.actividades, id, tocar(a, ctx, { conConflicto: false })) }, { cola: pendiente(ctx, 'actividades', id) });
}

/* ---------------------- Actividades del RTC: congresos y vacaciones ---------------------- */

function validarActividadRTC({ tipo, fecha, semana, anio, descripcion }) {
  if (!TIPOS_ACTIVIDAD_RTC.includes(tipo)) return 'Elige si es un congreso o unas vacaciones.';
  if (!fecha && !(semana && anio)) return 'Indica la fecha o la semana del año.';
  if (semana && (Number(semana) < 1 || Number(semana) > 53)) return 'La semana del año debe estar entre 1 y 53.';
  if (!String(descripcion ?? '').trim()) return 'Escribe la descripción de la actividad.';
  return '';
}

export function crearActividadRTC(estado, datos, ctx) {
  const error = validarActividadRTC(datos);
  if (error) return fallo(estado, error);
  const fecha = datos.fecha || '';
  const a = {
    ...nuevaActividadSinFecha(ctx), tipo: datos.tipo, fecha, objetivo: datos.descripcion.trim(),
    semana: fecha ? numeroSemana(fecha) : Number(datos.semana), anio: fecha ? anioSemanaIso(fecha) : Number(datos.anio),
  };
  return exito({ ...estado, actividades: [...estado.actividades, a] }, { dato: a, cola: pendiente(ctx, 'actividades', a.id, 'crear') });
}

function nuevaActividadSinFecha(ctx) {
  return { id: ctx.nuevoId(), clienteId: null, prospectoId: null, estado: 'Programada', resultado: null, origenId: null, hora: '', notas: '', fechaRealizacion: null,
    conConflicto: false, modificadoEn: null, compromisoId: null, actualizadoEn: ctx.ahora, version: 1 };
}

export function editarActividadRTC(estado, { id, ...datos }, ctx) {
  const a = estado.actividades.find((x) => x.id === id && esActividadRTC(x));
  if (!a) return fallo(estado, 'No se encontró la actividad.');
  const mezcla = { tipo: datos.tipo ?? a.tipo, fecha: datos.fecha !== undefined ? datos.fecha : a.fecha, semana: datos.semana ?? a.semana, anio: datos.anio ?? a.anio, descripcion: datos.descripcion ?? a.objetivo };
  const error = validarActividadRTC(mezcla);
  if (error) return fallo(estado, error);
  const fecha = mezcla.fecha || '';
  return exito({
    ...estado,
    actividades: reemplazar(estado.actividades, id, tocar(a, ctx, {
      tipo: mezcla.tipo, fecha, objetivo: mezcla.descripcion.trim(), semana: fecha ? numeroSemana(fecha) : Number(mezcla.semana), anio: fecha ? anioSemanaIso(fecha) : Number(mezcla.anio),
    })),
  }, { cola: pendiente(ctx, 'actividades', id) });
}

export function eliminarActividadRTC(estado, { id }, ctx) {
  return exito({ ...estado, actividades: estado.actividades.filter((x) => !(x.id === id && esActividadRTC(x))) }, { cola: pendiente(ctx, 'actividades', id, 'eliminar') });
}

/* ============================== SISTEMA: tiempo y sincronización ============================== */

// SYS-FR-155: «Programada» con fecha pasada → «Sin registrar» al día siguiente
export function transicionesAutomaticas(estado, _datos, ctx) {
  const actividades = aplicarTransiciones(estado.actividades, ctx.hoy, ctx.ahora);
  return actividades === estado.actividades ? exito(estado) : exito({ ...estado, actividades });
}

// SYS-FR-157: lo «calcula el servidor» (con conexión) y el dispositivo lo descarga
export function refrescarDerivados(estado, _datos, ctx) {
  const derivados = recalcularDerivados(estado, ctx.hoy);
  return JSON.stringify(derivados) === JSON.stringify(estado.derivados) ? exito(estado) : exito({ ...estado, derivados });
}

// Al recuperar internet y enviarse la cola (SYS-FR-075):
//   - clientes y prospectos «sin evaluar» (creados en otro dispositivo) se comparan y se marcan «posible duplicado» (SYS-FR-124)
//   - visitas «sin evaluar» que incumplan bloqueos o advertencias quedan «con conflicto», sin rechazarlas (SYS-FR-117)
//   - se recalculan los derivados y se limpia «pendiente de sincronizar»
export function sincronizar(estado, _datos, ctx) {
  let actual = { ...estado };
  const avisos = [];

  actual.clientes = actual.clientes.map((c) => {
    if (!c.sinEvaluar) return c;
    const dup = buscarClienteDuplicado(actual.clientes, c.nit, c.nombre, c.id);
    if (dup) avisos.push(`El cliente «${c.nombre}» parece repetido: revisa si lo fusionas o lo descartas.`);
    return { ...c, sinEvaluar: false, posibleDuplicadoDe: dup ? dup.id : null };
  });
  actual.prospectos = actual.prospectos.map((p) => {
    if (!p.sinEvaluar) return p;
    const dup = buscarProspectoDuplicado(actual.prospectos, p, p.id);
    return { ...p, sinEvaluar: false, posibleDuplicadoDe: dup ? dup.id : null };
  });
  actual.actividades = actual.actividades.map((a) => {
    if (!a.sinEvaluar || !esVisita(a)) return a;
    const r = validarVisita({ ...actual, actividades: actual.actividades.filter((x) => x.id !== a.id) }, { id: a.id, clienteId: a.clienteId, prospectoId: a.prospectoId, fecha: a.fecha, hora: a.hora, realizada: true }, ctx.hoy);
    const choca = r.errores.length + r.advertencias.length > 0;
    if (choca) avisos.push('Una visita sincronizada choca con otra: quedó marcada «con conflicto» para que la revises.');
    return { ...a, sinEvaluar: false, conConflicto: choca };
  });
  actual.ventas = actual.ventas.map((v) => (v.pendienteSync ? { ...v, pendienteSync: false } : v));
  actual.derivados = recalcularDerivados(actual, ctx.hoy);
  actual.ultimaSincronizacion = ctx.ahora;
  return exito(actual, { avisos });
}

/* ============================ Herramientas de demostración ============================ */
// Simulan lo que haría OTRO dispositivo, para poder probar SYS-FR-077, 117, 123 y 124 sin segundo celular.

export function simularOtroDispositivo(estado, { caso }, ctx) {
  if (caso === 'duplicado') {
    const base = estado.clientes.find((c) => !c.anonimizadoEn && !c.posibleDuplicadoDe);
    if (!base) return fallo(estado, 'No hay clientes para duplicar.');
    const copia = { ...base, id: ctx.nuevoId(), sinEvaluar: true, creadoSinConexion: true, fechaRegistro: ctx.hoy, estado: 'Nuevo', numeroExcel: null };
    return exito({ ...estado, clientes: [copia, ...estado.clientes], estadosUso: { ...estado.estadosUso, [copia.id]: { ...(estado.estadosUso[base.id] ?? {}) } } },
      { avisos: [`Se creó una copia de «${base.nombre}» como si viniera de otro dispositivo. Al sincronizar quedará «posible duplicado».`] });
  }
  if (caso === 'visita') {
    const base = estado.actividades.find((a) => esVisita(a) && a.clienteId && a.hora && a.estado === 'Programada');
    if (!base) return fallo(estado, 'Necesitas una visita programada con hora para simular el choque.');
    const copia = { ...base, id: ctx.nuevoId(), sinEvaluar: true, origenId: null, objetivo: 'Visita creada desde otro dispositivo' };
    return exito({ ...estado, actividades: [...estado.actividades, copia] }, { avisos: ['Se creó una visita con la misma fecha y hora de otra. Al sincronizar quedará «con conflicto».'] });
  }
  if (caso === 'conflicto') {
    const c = estado.clientes.find((x) => !x.anonimizadoEn);
    if (!c) return fallo(estado, 'No hay clientes.');
    const cf = { id: ctx.nuevoId(), tabla: 'clientes', registroId: c.id, campo: 'contactoGenerico', valorDescartado: 'ventas.otro@dispositivo.test', dispositivo: 'Celular Android (simulado)', fecha: ctx.hoy, hora: ctx.ahora.slice(11), restaurado: false };
    return exito({ ...estado, conflictos: [cf, ...estado.conflictos] }, { avisos: [`Se guardó un valor descartado en «${c.nombre}». Míralo en su ficha, pestaña Historial.`] });
  }
  return fallo(estado, 'Caso de demostración desconocido.');
}

/* ============================== Importación del Excel ============================== */
import { aplicarImportacion, resumirImportacion } from '../dominio/importacion.js';

// Aplica la importación ya confirmada y deja el registro en el historial de importaciones (SYS-FR-065)
export function importarExcel(estado, { analisis, decisiones, archivo }, ctx) {
  if (!analisis?.ok) return fallo(estado, 'No hay una importación lista para confirmar.');
  const resumen = resumirImportacion(analisis, decisiones);
  const { estado: aplicado, conteos, reactivados } = aplicarImportacion(estado, analisis, decisiones, ctx);
  const nuevo = {
    ...aplicado,
    importaciones: [{ id: ctx.nuevoId(), archivo, fecha: ctx.hoy, estado: 'Confirmada', nuevos: resumen.nuevos, actualizados: resumen.actualizados, omitidos: resumen.omitidos, porResolver: resumen.porResolver, errores: resumen.conError }, ...(estado.importaciones ?? [])],
  };
  nuevo.derivados = recalcularDerivados(nuevo, ctx.hoy);
  return exito(nuevo, { dato: { conteos, resumen }, avisos: reactivados.length ? [`Clientes que pasaron de inactivo a activo por una venta: ${reactivados.join(', ')}.`] : [], cola: pendiente(ctx, 'importaciones', archivo, 'importar') });
}
