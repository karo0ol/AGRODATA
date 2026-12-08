// Lógica de ventas y totales (M5 · SYS-FR-047 a 051, 061, 147).
//
// Una venta guarda el precio y el valor USADOS ese día (SYS-FR-049). Si la presentación no tenía
// precio, el valor queda en null y la venta se marca «sin valor» (SYS-FR-047).

import { calcularValor } from '../utils/calculos.js';

// Las ventas anuladas no se eliminan, pero no cuentan en reportes, historial, frecuencia ni última compra
export const estaAnulada = (v) => Boolean(v.anuladaEn);
export const ventasVigentes = (ventas = []) => ventas.filter((v) => !estaAnulada(v));
export const esSinValor = (v) => !estaAnulada(v) && v.valorTotal == null;

// Arma la venta con el precio actual de la presentación
export function armarVenta({ id, clienteId, producto, cantidad, fecha, oportunidadId = null, semana, ahora }) {
  const cant = Number(cantidad);
  const precio = producto.precio ?? null;
  return {
    id,
    clienteId,
    productoId: producto.id,
    presentacion: producto.presentacion ?? '',
    unidad: producto.unidad,            // la unidad con la que se hizo la venta (SYS-FR-160)
    contenido: producto.contenido ?? null,
    semana,
    fecha,
    cantidad: cant,
    precioUnitario: precio,
    valorTotal: calcularValor(cant, precio),
    oportunidadId,
    cerradaEn: fecha,
    anuladaEn: null,
    actualizadoEn: ahora,
    version: 1,
  };
}

// Edición (SYS-FR-147): si solo cambia la cantidad (o la fecha) se usa el precio GUARDADO en la venta;
// si cambia el producto o la presentación se usa el precio actual del nuevo producto (o «sin valor»).
export function editarVenta(venta, cambios, productoNuevo, semana, ahora) {
  const cambiaProducto = cambios.productoId && cambios.productoId !== venta.productoId;
  const cantidad = cambios.cantidad != null ? Number(cambios.cantidad) : venta.cantidad;
  const base = { ...venta, fecha: cambios.fecha ?? venta.fecha, semana, cantidad };
  if (cambiaProducto && productoNuevo) {
    const precio = productoNuevo.precio ?? null;
    return {
      ...base,
      productoId: productoNuevo.id,
      presentacion: productoNuevo.presentacion ?? '',
      unidad: productoNuevo.unidad,
      contenido: productoNuevo.contenido ?? null,
      precioUnitario: precio,
      valorTotal: calcularValor(cantidad, precio),
      actualizadoEn: ahora,
      version: (venta.version ?? 1) + 1,
    };
  }
  return {
    ...base,
    valorTotal: calcularValor(cantidad, venta.precioUnitario),
    actualizadoEn: ahora,
    version: (venta.version ?? 1) + 1,
  };
}

// Totales de un conjunto de ventas (SYS-FR-061): valor, envases y contenido por unidad de medida
// (sin mezclar litros con kilogramos). Las ventas «sin valor» no entran en el valor total.
export function totalesVentas(ventas = []) {
  const vigentes = ventasVigentes(ventas);
  const porUnidad = {};
  let valor = 0;
  let envases = 0;
  let sinValor = 0;
  for (const v of vigentes) {
    envases += Number(v.cantidad || 0);
    if (v.valorTotal == null) sinValor += 1;
    else valor += Number(v.valorTotal);
    if (v.contenido != null && v.unidad) {
      porUnidad[v.unidad] = (porUnidad[v.unidad] ?? 0) + Number(v.cantidad || 0) * Number(v.contenido);
    }
  }
  return { valor, envases, porUnidad, sinValor, cantidadVentas: vigentes.length };
}

// Texto «120 envases · 3.200 kg · 150 L»
export function resumenCantidades({ envases, porUnidad }, sigla) {
  const partes = [`${envases.toLocaleString('es-CO')} envases`];
  for (const [unidad, cantidad] of Object.entries(porUnidad)) {
    partes.push(`${cantidad.toLocaleString('es-CO', { maximumFractionDigits: 2 })} ${sigla[unidad] ?? unidad}`);
  }
  return partes.join(' · ');
}

// Cuando el RTC asigna un precio a una presentación, las ventas «sin valor» de ella pueden valorarse (SYS-FR-047)
export const ventasSinValorDe = (ventas, productoId) =>
  ventas.filter((v) => v.productoId === productoId && esSinValor(v));

export function valorarVentas(ventas, productoId, precio, ahora) {
  return ventas.map((v) =>
    v.productoId === productoId && esSinValor(v)
      ? { ...v, precioUnitario: precio, valorTotal: calcularValor(v.cantidad, precio), actualizadoEn: ahora, version: (v.version ?? 1) + 1 }
      : v,
  );
}

// Productos más vendidos: [{ productoId, cantidad (envases), valor }] de mayor a menor cantidad (SYS-FR-128)
export function productosMasVendidos(ventas = [], limite = 10) {
  const mapa = {};
  for (const v of ventasVigentes(ventas)) {
    const a = (mapa[v.productoId] ??= { productoId: v.productoId, cantidad: 0, valor: 0, ventas: 0 });
    a.cantidad += Number(v.cantidad || 0);
    a.valor += Number(v.valorTotal || 0);
    a.ventas += 1;
  }
  return Object.values(mapa).sort((x, y) => y.cantidad - x.cantidad).slice(0, limite);
}

// Cantidades potenciales (oportunidades abiertas) frente a ventas efectivas, por cliente y producto (SYS-FR-129).
// Las oportunidades NO se cuentan como ventas (SYS-FR-043).
export function potencialVsEfectivo(oportunidades = [], ventas = []) {
  const mapa = {};
  const llave = (c, p) => `${c}|${p}`;
  for (const o of oportunidades) {
    const a = (mapa[llave(o.clienteId, o.productoId)] ??= { clienteId: o.clienteId, productoId: o.productoId, potencial: 0, vendido: 0 });
    a.potencial += Number(o.cantidad || 0);
  }
  for (const v of ventasVigentes(ventas)) {
    const k = llave(v.clienteId, v.productoId);
    if (mapa[k]) mapa[k].vendido += Number(v.cantidad || 0);
  }
  return Object.values(mapa);
}
