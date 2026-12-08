// Formatos y cálculos sencillos que usan varias pantallas.

// 2900000 -> "$ 2.900.000"
export function formatearMoneda(valor) {
  return Number(valor || 0).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
}
export const formatoPesos = (n) => '$' + Number(n || 0).toLocaleString('es-CO');

// 1234.5 -> "1.234,5"
export const formatoNumero = (n, decimales = 2) =>
  Number(n || 0).toLocaleString('es-CO', { maximumFractionDigits: decimales });

export function calcularPorcentaje(parte, total) {
  if (!total) return 0;
  return Math.round((parte / total) * 100);
}

// valor = cantidad × precio unitario (null si el precio está vacío: la venta queda «sin valor», SYS-FR-047)
export function calcularValor(cantidad, precioUnitario) {
  if (precioUnitario == null || precioUnitario === '') return null;
  const c = Number(cantidad);
  const p = Number(precioUnitario);
  if (Number.isNaN(c) || Number.isNaN(p)) return null;
  return c * p;
}

export const SIGLA_UNIDAD = { Litro: 'L', Kilogramo: 'kg', Metro: 'm' };
export const MAYUSCULA_INICIAL = (t = '') => t.charAt(0).toUpperCase() + t.slice(1);
