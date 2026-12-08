// Exportación a Excel o CSV (M7 · SYS-FR-063 y 091).
//  - No se exportan clientes ni prospectos anonimizados; sus ventas salen como «Anonimizado».
//  - Las ventas anuladas se exportan con la marca «anulada» (y NO van en el formato del Excel del RTC).

import { ventasVigentes } from './ventas.js';
import { normalizarFinca } from '../utils/texto.js';

const nombreProducto = (estado, id) => {
  const p = estado.productos.find((x) => x.id === id);
  return p ? { producto: p.nombre, presentacion: p.presentacion ?? '' } : { producto: '', presentacion: '' };
};
const nombreCliente = (estado, id) => {
  const c = estado.clientes.find((x) => x.id === id);
  return !c || c.anonimizadoEn ? 'Anonimizado' : c.nombre;
};
const vigentesClientes = (estado) => estado.clientes.filter((c) => !c.anonimizadoEn);

export const ENTIDADES = {
  clientes: {
    texto: 'Clientes',
    filas: (e) => vigentesClientes(e).map((c) => ({
      NIT: c.nit, DV: c.dv, 'Finca / empresa': c.nombre, 'Tipo de persona': c.tipoPersona, Grupo: c.grupo, Zona: c.zona, Departamento: c.departamento, Municipio: c.municipio,
      'Unidad de negocio': c.unidadNegocio, 'Tipo de cliente': c.tipoCliente, Target: c.target, Estado: c.estado, 'Tipo de cultivo': (c.cultivos ?? []).join(', '),
      'Contacto genérico': c.contactoGenerico, 'Patrón de compra': c.patronCompra, 'Frecuencia ajustada (días)': c.frecuenciaAjustada ?? '', Latitud: c.latitud ?? '', Longitud: c.longitud ?? '', 'Fecha de registro': c.fechaRegistro,
    })),
  },
  prospectos: {
    texto: 'Prospectos',
    filas: (e) => e.prospectos.filter((p) => !p.anonimizadoEn).map((p) => ({
      Nombre: p.nombre, NIT: p.nit, Teléfono: p.telefono, Correo: p.correo, Departamento: p.departamento, Municipio: p.municipio, 'Modelo de negocio': p.modeloNegocio, Sector: p.sector,
      Convertido: p.clienteId ? 'Sí' : 'No', 'Fecha de conversión': p.fechaConversion ?? '', Seguimientos: p.seguimientos.length,
    })),
  },
  visitas: {
    texto: 'Visitas',
    filas: (e) => e.actividades.filter((a) => a.clienteId || a.prospectoId).map((a) => ({
      Fecha: a.fecha, Hora: a.hora, Semana: a.semana, Tipo: a.tipo, Cliente: a.clienteId ? nombreCliente(e, a.clienteId) : (e.prospectos.find((p) => p.id === a.prospectoId)?.nombre || 'Anonimizado'),
      Objetivo: a.objetivo, Estado: a.estado, Resultado: a.resultado ?? '', Notas: a.notas,
    })),
  },
  compromisos: {
    texto: 'Compromisos',
    filas: (e) => e.compromisos.map((k) => ({
      Cliente: nombreCliente(e, k.clienteId), Tipo: k.tipo, Producto: k.productoId ? nombreProducto(e, k.productoId).producto : '', Descripción: k.descripcion, Observaciones: k.observaciones,
      Fecha: k.fecha ?? '', Semana: k.semana ?? '', Año: k.anio ?? '', Estado: k.estado,
    })),
  },
  oportunidades: {
    texto: 'Oportunidades',
    filas: (e) => e.oportunidades.map((o) => ({
      Cliente: nombreCliente(e, o.clienteId), ...nombreProducto(e, o.productoId), 'Cantidad potencial (envases)': o.cantidad, Estado: o.estado, Fecha: o.fecha,
    })),
  },
  ventas: {
    texto: 'Ventas',
    filas: (e) => e.ventas.map((v) => ({
      Fecha: v.fecha, Semana: v.semana, Cliente: nombreCliente(e, v.clienteId), ...nombreProducto(e, v.productoId), Unidad: v.unidad, 'Cantidad (envases)': v.cantidad,
      'Precio unitario': v.precioUnitario ?? '', 'Valor total': v.valorTotal ?? '', 'Sin valor': v.valorTotal == null && !v.anuladaEn ? 'Sí' : '', Anulada: v.anuladaEn ? `anulada (${v.anuladaEn})` : '',
    })),
  },
  comprasProyectadas: {
    texto: 'Compras proyectadas',
    filas: (e) => e.comprasProyectadas.map((p) => ({ Cliente: nombreCliente(e, p.clienteId), ...nombreProducto(e, p.productoId), Año: p.anio, Mes: p.mes, 'Cantidad proyectada (envases)': p.cantidad })),
  },
  productos: {
    texto: 'Catálogo de productos',
    filas: (e) => e.productos.map((p) => ({ Referencia: p.referencia, Producto: p.nombre, Presentación: p.presentacion, Contenido: p.contenido, Unidad: p.unidad, 'Precio unitario': p.precio ?? '' })),
  },
};

// Formato del Excel del RTC (SYS-FR-091): se puede volver a importar sin duplicar.
// NUMERO consecutivo y el nombre del RTC de su perfil; sin clientes anonimizados ni ventas anuladas.
export function filasFormatoRTC(estado, nombreRTC) {
  const clientes = [...vigentesClientes(estado)].sort((a, b) => (a.fechaRegistro + a.nombre).localeCompare(b.fechaRegistro + b.nombre));
  const filas = [];
  clientes.forEach((c, i) => {
    const base = { NUMERO: i + 1, 'REPRESENTANTE TECNICO COMERCIAL': nombreRTC, NIT: c.nit, DV: c.dv, FINCA: c.nombre, CIUDAD: c.municipio, ZONA: c.zona, 'GRUPO/INDEPENDIENTE': c.grupo };
    const ventas = ventasVigentes(estado.ventas).filter((v) => v.clienteId === c.id);
    for (const p of estado.productos) {
      const uso = estado.estadosUso[c.id]?.[p.id] ?? 'No codificado';
      const opo = estado.oportunidades.find((o) => o.clienteId === c.id && o.productoId === p.id && o.estado === 'Abierta');
      const fila = { ...base, PRODUCTO: p.nombre, PRESENTACION: p.presentacion, ESTADO: uso === 'No codificado' ? 'No esta Codificado' : uso, OPORTUNIDAD: opo?.cantidad ?? '' };
      filas.push({ ...fila, 'FECHA VENTA': '', 'CANT VENTA': '', 'V/R UNITARIO': '', 'VALOR TOTAL': '' });
      ventas.filter((v) => v.productoId === p.id).forEach((v) => filas.push({ ...fila, OPORTUNIDAD: '', 'FECHA VENTA': v.fecha, 'CANT VENTA': v.cantidad, 'V/R UNITARIO': v.precioUnitario ?? '', 'VALOR TOTAL': v.valorTotal ?? '' }));
    }
  });
  return filas;
}

export { normalizarFinca };
