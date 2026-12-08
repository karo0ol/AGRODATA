// Piezas comunes de las mutaciones. Cada mutación es una función PURA:
//     (estado, datos, ctx) => { estado, ok, error?, avisos?, dato?, cola? }
// ctx = { hoy, ahora, enLinea, nuevoId } (así se pueden probar sin navegador).
//   ok:      false si no se pudo (error trae el mensaje claro en español, SYS-US-006)
//   avisos:  mensajes informativos para el RTC (por ejemplo «el producto pasó a En uso»)
//   cola:    cambios que quedan pendientes de sincronizar cuando no hay conexión (SYS-FR-075)

import { numeroSemana, anioSemanaIso } from '../utils/fechas.js';
import { ESTADOS_USO } from '../data/catalogos.js';

export const fallo = (estado, error, extra = {}) => ({ estado, ok: false, error, ...extra });
export const exito = (estado, extra = {}) => ({ estado, ok: true, avisos: [], cola: [], ...extra });

export const semanaDe = (fecha) => ({ semana: numeroSemana(fecha), anio: anioSemanaIso(fecha) });

// Cada cambio guardado sin conexión se cuenta como pendiente (si hay conexión se envía de inmediato)
export const pendiente = (ctx, tabla, id, operacion = 'guardar') => (ctx.enLinea ? [] : [{ tabla, id, operacion }]);

export const estadoDeUsoInicial = (productos) => Object.fromEntries(productos.map((p) => [p.id, ESTADOS_USO[0]]));

// Reemplaza un elemento de una lista por id
export const reemplazar = (lista, id, cambios) => lista.map((x) => (x.id === id ? { ...x, ...cambios } : x));

// Sube la versión del registro y anota cuándo se modificó (SYS-FR-077)
export const tocar = (registro, ctx, cambios = {}) => ({ ...registro, ...cambios, actualizadoEn: ctx.ahora, version: (registro.version ?? 1) + 1 });

// Agrega un valor a una lista del catálogo del RTC una sola vez (zonas, grupos, unidades de negocio…)
export function conValor(lista, valor) {
  const v = String(valor ?? '').trim();
  if (!v) return lista;
  const existe = lista.some((x) => x.toLowerCase() === v.toLowerCase());
  return existe ? lista : [...lista, v];
}
