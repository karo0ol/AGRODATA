// Lógica de compromisos (M4 · SYS-FR-038, 041, 042, 149).
import { PRODUCTO_EN_COMPROMISO } from '../data/catalogos.js';
import { lunesDeSemanaIso } from '../utils/fechas.js';

// % de cumplimiento = cumplidos ÷ (cumplidos + incumplidos) × 100. Los pendientes no cuentan.
// Si no hay cumplidos ni incumplidos devuelve porcentaje null («Sin datos») (SYS-FR-041).
export function resumirCompromisos(compromisos = []) {
  const cumplidos = compromisos.filter((c) => c.estado === 'Cumplido').length;
  const incumplidos = compromisos.filter((c) => c.estado === 'Incumplido').length;
  const pendientes = compromisos.filter((c) => c.estado === 'Pendiente').length;
  const cerrados = cumplidos + incumplidos;
  return {
    total: compromisos.length,
    cumplidos,
    incumplidos,
    pendientes,
    porcentaje: cerrados === 0 ? null : Math.round((cumplidos / cerrados) * 100),
  };
}
export const textoCumplimiento = (porcentaje) => (porcentaje == null ? 'Sin datos' : `${porcentaje} %`);

// Valida los datos de un compromiso según su tipo (SYS-FR-038). Devuelve un texto de error o ''.
export function validarCompromiso({ tipo, productoId, descripcion, fecha, semana, anio }) {
  const regla = PRODUCTO_EN_COMPROMISO[tipo];
  if (!tipo) return 'Elige el tipo de compromiso.';
  if (regla === 'obligatorio' && !productoId) {
    return `Un compromiso de tipo «${tipo}» necesita un producto. Elige el producto.`;
  }
  if (!String(descripcion ?? '').trim()) return 'Escribe la descripción del compromiso.';
  if (!fecha && !(semana && anio)) return 'Indica la fecha del compromiso o, si solo la conoces, la semana del año.';
  if (semana && (Number(semana) < 1 || Number(semana) > 53)) return 'La semana del año debe estar entre 1 y 53.';
  return '';
}

// Un compromiso de tipo que «no lleva producto» no guarda ninguno
export const productoPermitido = (tipo) => PRODUCTO_EN_COMPROMISO[tipo] !== 'no';

// Fecha desde la cual el compromiso aparece en agenda y alertas: su fecha, o el lunes de su semana (SYS-FR-040)
export function fechaInicioCompromiso(c) {
  if (c.fecha) return c.fecha;
  if (c.semana && c.anio) return lunesDeSemanaIso(Number(c.anio), Number(c.semana));
  return null;
}
