// Registro de auditoría (SYS-SEC-020): fecha, hora y usuario de los eventos importantes.
// Las anonimizaciones se guardan SOLO con el identificador del registro y la fecha, en un registro
// aparte que no se restaura junto con los datos (SYS-FR-154).
// En el sistema real esto vive en el servidor; aquí se guarda en el dispositivo.

import { ahoraBogota } from './fechas.js';
import { crearAuditoriaSemilla } from '../store/semilla.js';

const claveEventos = (correo) => `agrodata_auditoria_${correo}`;
const claveAnon = (correo) => `agrodata_anonimizaciones_${correo}`;

const leerLista = (clave) => { try { return JSON.parse(localStorage.getItem(clave)) ?? []; } catch { return []; } };

export function registrarEvento(correo, tipo, detalle = '') {
  if (!correo) return;
  const { fecha, hora } = ahoraBogota();
  const lista = leerLista(claveEventos(correo));
  lista.push({ id: Date.now() + Math.random(), tipo, fecha, hora, detalle });
  try { localStorage.setItem(claveEventos(correo), JSON.stringify(lista.slice(-500))); } catch { /* sin espacio */ }
}

export function leerEventos(correo) {
  const lista = leerLista(claveEventos(correo));
  // Las anonimizaciones se muestran solo con el identificador y la fecha (SYS-FR-144)
  return lista
    .map((e) => (e.tipo === 'Anonimización' ? { ...e, detalle: `Registro ${e.detalle}` } : e))
    .sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`));
}

// Para la cuenta de demostración, precarga eventos de ejemplo la primera vez
export function sembrarAuditoria(correo, hoy) {
  if (leerLista(claveEventos(correo)).length === 0) {
    try { localStorage.setItem(claveEventos(correo), JSON.stringify(crearAuditoriaSemilla(hoy))); } catch { /* nada */ }
  }
}

export function registrarAnonimizacion(correo, { tipo, id }) {
  const { fecha } = ahoraBogota();
  const lista = leerLista(claveAnon(correo));
  lista.push({ tipo, id, fecha });
  try { localStorage.setItem(claveAnon(correo), JSON.stringify(lista)); } catch { /* nada */ }
  registrarEvento(correo, 'Anonimización', `${id} · ${fecha}`);
}
export const leerAnonimizaciones = (correo) => leerLista(claveAnon(correo));
