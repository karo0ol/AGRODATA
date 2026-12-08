// Seguimiento por historial y presupuesto (M6 · SYS-FR-052 a 059, 137 a 139, 157, 162).
//
// El SyRS pide que el SERVIDOR calcule la frecuencia, el patrón, los meses con compras del año
// anterior y la última compra, y que el dispositivo descargue esos valores ya calculados
// (SYS-FR-157). Aquí «recalcularDerivados» hace ese cálculo; el almacén lo ejecuta solo con
// conexión, así sin conexión se siguen usando los últimos valores descargados.

import { TOLERANCIA_POR_DEFECTO } from '../data/catalogos.js';
import { diasEntre } from '../utils/fechas.js';
import { ventasVigentes } from './ventas.js';

const unicos = (arr) => [...new Set(arr)];

// Fechas distintas de compra de un cliente (ya ordenadas); las ventas anuladas no cuentan
export function fechasDeCompra(ventas, clienteId) {
  return unicos(ventasVigentes(ventas).filter((v) => v.clienteId === clienteId).map((v) => v.fecha)).sort();
}

// Frecuencia = promedio de días entre compras consecutivas. Con menos de 2 compras no hay (SYS-FR-055).
export function frecuenciaCalculada(fechas) {
  if (fechas.length < 2) return null;
  let suma = 0;
  for (let i = 1; i < fechas.length; i++) suma += diasEntre(fechas[i - 1], fechas[i]);
  return Math.max(1, Math.round(suma / (fechas.length - 1)));
}

// Meses (1 a 12) en que el cliente compró en un año dado
export const mesesConCompras = (ventas, clienteId, anio) =>
  unicos(
    ventasVigentes(ventas)
      .filter((v) => v.clienteId === clienteId && v.fecha.startsWith(`${anio}-`))
      .map((v) => Number(v.fecha.slice(5, 7))),
  ).sort((a, b) => a - b);

// Valores que «calcula el servidor» para cada cliente (SYS-FR-157)
export function recalcularDerivados(estado, hoy) {
  const anio = Number(hoy.slice(0, 4));
  const resultado = {};
  for (const c of estado.clientes) {
    if (c.anonimizadoEn) continue;
    const fechas = fechasDeCompra(estado.ventas, c.id);
    resultado[c.id] = {
      frecuencia: frecuenciaCalculada(fechas),
      numCompras: fechas.length,
      ultimaCompra: fechas.length ? fechas[fechas.length - 1] : null,
      mesesAnioAnterior: mesesConCompras(estado.ventas, c.id, anio - 1),
      patron: c.patronCompra,
    };
  }
  return resultado;
}

// Frecuencia que se usa: la ajustada a mano manda sobre la calculada (SYS-FR-058)
export const frecuenciaVigente = (cliente, derivado) => cliente.frecuenciaAjustada ?? derivado?.frecuencia ?? null;

// Meses pronosticados de un cliente «por meses»: los del año anterior + los de sus compras proyectadas
// del año en curso (SYS-FR-162)
export function mesesPronosticados(estado, cliente, derivado, hoy) {
  const anio = Number(hoy.slice(0, 4));
  const proyectados = estado.comprasProyectadas
    .filter((p) => p.clienteId === cliente.id && Number(p.anio) === anio)
    .map((p) => Number(p.mes));
  return unicos([...(derivado?.mesesAnioAnterior ?? []), ...proyectados]).sort((a, b) => a - b);
}

// Clasifica a los clientes activos y nuevos (SYS-FR-059, 137 y 162):
//   requieren:     clientes «regulares» atrasados + clientes «por meses» con mes pronosticado sin compra
//   sinFrecuencia: clientes «regulares» con menos de 2 compras y sin frecuencia ajustada a mano
export function clasificarSeguimiento(estado, hoy) {
  const tolerancia = estado.perfil?.tolerancia ?? TOLERANCIA_POR_DEFECTO;
  const anio = Number(hoy.slice(0, 4));
  const mesActual = Number(hoy.slice(5, 7));
  const requieren = [];
  const sinFrecuencia = [];

  for (const cliente of estado.clientes) {
    if (cliente.anonimizadoEn) continue;
    if (cliente.estado !== 'Activo' && cliente.estado !== 'Nuevo') continue;
    const d = estado.derivados?.[cliente.id];

    if (cliente.patronCompra === 'Por meses') {
      const pronostico = mesesPronosticados(estado, cliente, d, hoy);
      const comprasEsteAnio = mesesConCompras(estado.ventas, cliente.id, anio);
      // El mes en curso está pronosticado y todavía no tiene compra registrada: aparece desde el primer
      // día de ese mes y deja de aparecer cuando se registra la compra (SYS-FR-162)
      const pendientes = pronostico.includes(mesActual) && !comprasEsteAnio.includes(mesActual) ? [mesActual] : [];
      if (pendientes.length > 0) {
        requieren.push({
          cliente,
          patron: 'Por meses',
          mesesPendientes: pendientes,
          pronostico,
          ultimaCompra: d?.ultimaCompra ?? null,
          motivo: 'Mes pronosticado sin compra registrada',
        });
      }
      continue;
    }

    const frecuencia = frecuenciaVigente(cliente, d);
    if (frecuencia == null) {
      // «Regular» sin frecuencia: menos de 2 compras (SYS-FR-137)
      sinFrecuencia.push({ cliente, numCompras: d?.numCompras ?? 0, ultimaCompra: d?.ultimaCompra ?? null });
      continue;
    }
    if (!d?.ultimaCompra) continue;
    const dias = diasEntre(d.ultimaCompra, hoy);
    const limite = frecuencia * (1 + tolerancia / 100);
    if (dias > limite) {
      requieren.push({
        cliente, patron: 'Regular', dias, frecuencia, limite, ultimaCompra: d.ultimaCompra,
        motivo: `${dias} días sin comprar (frecuencia de ${frecuencia} días + ${tolerancia} % de tolerancia)`,
      });
    }
  }
  requieren.sort((a, b) => (b.dias ?? 0) - (a.dias ?? 0));
  return { requieren, sinFrecuencia, tolerancia };
}

// Clientes con compras en un mes de un año (filtro «por mes de compra», SYS-FR-054)
export function clientesConComprasEnMes(ventas, anio, mes) {
  const prefijo = `${anio}-${String(mes).padStart(2, '0')}`;
  return unicos(ventasVigentes(ventas).filter((v) => v.fecha.startsWith(prefijo)).map((v) => v.clienteId));
}
