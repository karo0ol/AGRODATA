// Fechas de la app (SW-DC-012).
//
// - Las fechas de calendario se guardan como texto "AAAA-MM-DD" y las horas como "HH:MM",
//   SIN zona horaria. Así se evita el error típico de new Date("2026-11-17"), que lee la
//   fecha en UTC y en Colombia muestra el día anterior.
// - «Hoy», «mañana», los recordatorios y las semanas ISO 8601 se calculan siempre con la
//   zona horaria America/Bogotá (UTC-5), sin importar la zona del dispositivo.

const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

const ZONA_HORARIA = 'America/Bogota';
const dosDigitos = (n) => String(n).padStart(2, '0');

// Date -> "AAAA-MM-DD" (con los componentes locales del objeto Date)
export function aISO(fecha) {
  return `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`;
}

// "AAAA-MM-DD" -> Date (hora local, sin desfase)
export function deISO(iso) {
  if (!iso) return null;
  const [anio, mes, dia] = iso.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

// Fecha y hora de Bogotá en este instante: { fecha: 'AAAA-MM-DD', hora: 'HH:MM' }
export function ahoraBogota(instante = new Date()) {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(instante).reduce((acc, p) => ({ ...acc, [p.type]: p.value }), {});
  return { fecha: `${partes.year}-${partes.month}-${partes.day}`, hora: `${partes.hour}:${partes.minute}` };
}

// Fecha de hoy en Bogotá
export function hoyISO() {
  return ahoraBogota().fecha;
}

// "2026-11-17" -> "17/11/2026"
export function formatearFecha(iso) {
  if (!iso) return '—';
  const [anio, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${anio}`;
}

// "2026-11-17" -> "martes 17 de noviembre de 2026"
export function formatearFechaLarga(iso) {
  const fecha = deISO(iso);
  if (!fecha) return '—';
  return `${DIAS_SEMANA[fecha.getDay()]} ${fecha.getDate()} de ${MESES[fecha.getMonth()]} de ${fecha.getFullYear()}`;
}

// "14:30" -> "2:30 p. m."
export function formatearHora(hora) {
  if (!hora) return '';
  const [h, m] = hora.split(':').map(Number);
  const sufijo = h >= 12 ? 'p. m.' : 'a. m.';
  const hora12 = h % 12 === 0 ? 12 : h % 12;
  return `${hora12}:${dosDigitos(m)} ${sufijo}`;
}

// "2026-11-17 14:30" -> "17/11/2026 2:30 p. m."
export function formatearFechaHora(texto) {
  if (!texto) return '—';
  const [fecha, hora] = texto.split(' ');
  return `${formatearFecha(fecha)}${hora ? ' ' + formatearHora(hora) : ''}`;
}

// Días de diferencia entre dos fechas (positivo si "hasta" es posterior)
export function diasEntre(desdeISO, hastaISO) {
  const [a1, m1, d1] = desdeISO.split('-').map(Number);
  const [a2, m2, d2] = hastaISO.split('-').map(Number);
  return Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1)) / 86400000);
}

// Suma (o resta, con negativos) días a una fecha "AAAA-MM-DD"
export function agregarDias(iso, dias) {
  const fecha = deISO(iso);
  fecha.setDate(fecha.getDate() + dias);
  return aISO(fecha);
}

// Suma meses a una fecha; si el día no existe en el mes destino, usa el último día (31 ene + 1 mes = 28/29 feb)
export function agregarMeses(iso, meses) {
  const [anio, mes, dia] = iso.split('-').map(Number);
  const destino = new Date(anio, mes - 1 + meses, 1);
  const ultimoDia = new Date(destino.getFullYear(), destino.getMonth() + 1, 0).getDate();
  destino.setDate(Math.min(dia, ultimoDia));
  return aISO(destino);
}

export const esPasada = (iso) => Boolean(iso) && iso < hoyISO();

// "Hoy", "Mañana", "Ayer", "En 3 días", "Hace 2 días"
export function etiquetaRelativa(iso) {
  if (!iso) return '';
  const d = diasEntre(hoyISO(), iso);
  if (d === 0) return 'Hoy';
  if (d === 1) return 'Mañana';
  if (d === -1) return 'Ayer';
  return d > 1 ? `En ${d} días` : `Hace ${-d} días`;
}

/* ---------------- Semanas ISO 8601 (la semana empieza el lunes) ---------------- */

export function inicioSemana(iso) {
  const fecha = deISO(iso);
  const desdeLunes = (fecha.getDay() + 6) % 7; // lunes = 0 ... domingo = 6
  fecha.setDate(fecha.getDate() - desdeLunes);
  return aISO(fecha);
}

export const finSemana = (iso) => agregarDias(inicioSemana(iso), 6);

// Los 7 días (lunes a domingo) de la semana que contiene la fecha
export function diasDeLaSemana(iso) {
  const lunes = inicioSemana(iso);
  return Array.from({ length: 7 }, (_, i) => agregarDias(lunes, i));
}

// Número de semana ISO 8601 de una fecha (1 a 53)
export function numeroSemana(iso) {
  const fecha = deISO(iso);
  const d = new Date(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()));
  const dia = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dia);
  const inicioAnio = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - inicioAnio) / 86400000 + 1) / 7);
}

// Año ISO de una fecha: el jueves de su semana decide a qué año pertenece
// (el 1 de enero de 2027 cae en la semana 53 de 2026).
export function anioSemanaIso(iso) {
  return Number(agregarDias(inicioSemana(iso), 3).slice(0, 4));
}

// Cuántas semanas tiene un año ISO: 52 o 53 (SYS-FR-027). El 28 de diciembre siempre cae en la última.
export function semanasDelAnio(anio) {
  return numeroSemana(`${anio}-12-28`);
}

// Lunes de la semana ISO «semana» del año «anio»
export function lunesDeSemanaIso(anio, semana) {
  // El 4 de enero siempre está en la semana 1
  return agregarDias(inicioSemana(`${anio}-01-04`), (semana - 1) * 7);
}

/* ---------------- Calendario por mes ---------------- */

export const nombreMes = (mes) => MESES[mes];          // 0 = enero ... 11 = diciembre
export const nombreMesDeNumero = (mes1a12) => MESES[mes1a12 - 1];

export function cambiarMes(anio, mes, delta) {
  const fecha = new Date(anio, mes + delta, 1);
  return { anio: fecha.getFullYear(), mes: fecha.getMonth() };
}

export const primerDiaDelMes = (anio, mes1a12) => `${anio}-${dosDigitos(mes1a12)}-01`;

// Celdas del calendario de un mes, de lunes a domingo
export function diasDelMes(anio, mes) {
  const primero = aISO(new Date(anio, mes, 1));
  const ultimo = aISO(new Date(anio, mes + 1, 0));
  const fin = finSemana(ultimo);
  const celdas = [];
  let cursor = inicioSemana(primero);
  while (cursor <= fin) {
    const fecha = deISO(cursor);
    celdas.push({ iso: cursor, dia: fecha.getDate(), delMes: fecha.getMonth() === mes });
    cursor = agregarDias(cursor, 1);
  }
  return celdas;
}

/* ---------------- Nombres cortos que usan las páginas ---------------- */
export const sumarDias = agregarDias;
export const lunesDe = inicioSemana;
export const semanaDelAnio = numeroSemana;
export const formatoFecha = formatearFecha;
