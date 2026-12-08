// Mutaciones de clientes, prospectos, catálogos, documentos, productos, oportunidades,
// compromisos, ventas y compras proyectadas. Ver comun.js para la forma de cada resultado.

import { agregarMeses, numeroSemana, anioSemanaIso, hoyISO } from '../utils/fechas.js';
import { normalizarNIT, normalizarFinca } from '../utils/texto.js';
import { validarCliente, buscarProspectoDuplicado } from '../dominio/clientes.js';
import { validarCompromiso, productoPermitido } from '../dominio/compromisos.js';
import { armarVenta, editarVenta as editarVentaDominio, ventasSinValorDe, valorarVentas } from '../dominio/ventas.js';
import { recalcularDerivados } from '../dominio/seguimiento.js';
import { anonimizarCliente, anonimizarProspecto } from '../dominio/anonimizar.js';
import { unidadInicial, UNIDADES_MEDIDA, ESTADOS_USO, TIPOS_DOCUMENTO_INICIALES } from '../data/catalogos.js';
import { fallo, exito, pendiente, semanaDe, estadoDeUsoInicial, reemplazar, tocar, conValor } from './comun.js';

/* ============================== CATÁLOGOS DEL RTC ============================== */

const LISTAS = { zona: 'zonas', unidadNegocio: 'unidadesNegocio', grupo: 'grupos', cultivo: 'tiposCultivo' };

// SYS-FR-009: cada valor nuevo se crea una sola vez y queda disponible en la lista
export function agregarCatalogo(estado, { lista, nombre }, ctx) {
  const limpio = String(nombre ?? '').trim();
  if (!limpio) return fallo(estado, 'Escribe el nombre que quieres agregar.');
  if (lista === 'tipoDocumento') {
    const existe = estado.catalogos.tiposDocumento.some((t) => t.nombre.toLowerCase() === limpio.toLowerCase());
    if (existe) return fallo(estado, 'Ese tipo de documento ya existe en tu catálogo.');
    const tipo = { id: ctx.nuevoId(), nombre: limpio };
    return exito({ ...estado, catalogos: { ...estado.catalogos, tiposDocumento: [...estado.catalogos.tiposDocumento, tipo] } }, { dato: tipo });
  }
  const clave = LISTAS[lista];
  const actuales = estado.catalogos[clave];
  if (actuales.some((x) => x.toLowerCase() === limpio.toLowerCase())) return fallo(estado, 'Ese valor ya existe en la lista. Elígelo de la lista.');
  return exito({ ...estado, catalogos: { ...estado.catalogos, [clave]: [...actuales, limpio] } }, { dato: limpio });
}

// SYS-FR-146: el RTC asigna una zona a cada municipio y se propone en los clientes nuevos del mismo municipio
export function asignarZonaMunicipio(estado, { departamento, municipio, zona }) {
  return exito({ ...estado, catalogos: { ...estado.catalogos, zonaPorMunicipio: { ...estado.catalogos.zonaPorMunicipio, [`${departamento}|${municipio}`]: zona } } });
}

/* ================================== CLIENTES ================================== */

const CAMPOS_CLIENTE = ['nombre', 'nit', 'dv', 'tipoPersona', 'contactoGenerico', 'nombreContacto', 'telefonoContacto', 'grupo', 'target', 'departamento',
  'municipio', 'zona', 'unidadNegocio', 'tipoCliente', 'estado', 'cultivos'];

function prepararCatalogos(estado, d) {
  const c = estado.catalogos;
  return {
    ...c,
    zonas: conValor(c.zonas, d.zona),
    grupos: conValor(c.grupos, d.grupo),
    unidadesNegocio: conValor(c.unidadesNegocio, d.unidadNegocio),
    tiposCultivo: (d.cultivos ?? []).reduce((acc, x) => conValor(acc, x), c.tiposCultivo),
    zonaPorMunicipio: d.zona && d.municipio ? { ...c.zonaPorMunicipio, [`${d.departamento}|${d.municipio}`]: c.zonaPorMunicipio[`${d.departamento}|${d.municipio}`] ?? d.zona } : c.zonaPorMunicipio,
  };
}

// Controles a los 3 y 6 meses del registro de un cliente creado en la app o convertido (SYS-FR-056)
export function crearControles(cliente, fechaBase, ctx) {
  return [3, 6].map((meses) => {
    const fecha = agregarMeses(fechaBase, meses);
    return {
      id: ctx.nuevoId(), tipo: `Control ${meses} meses`, clienteId: cliente.id, prospectoId: null, estado: 'Programada', resultado: null, origenId: null,
      fecha, hora: '', ...semanaDe(fecha), objetivo: `Control a ${meses} meses del registro`, notas: '', fechaRealizacion: null, conConflicto: false,
      modificadoEn: null, compromisoId: null, actualizadoEn: ctx.ahora, version: 1,
    };
  });
}

export function crearCliente(estado, datos, ctx, opciones = {}) {
  const errores = validarCliente(datos, estado);
  if (Object.keys(errores).length > 0) return fallo(estado, 'Revisa los campos marcados en rojo.', { errores });
  const fechaRegistro = opciones.fechaRegistro ?? ctx.hoy;
  const cliente = {
    id: ctx.nuevoId(),
    nombre: datos.nombre.trim(), nit: normalizarNIT(datos.nit), dv: String(datos.dv ?? '').trim(),
    tipoPersona: datos.tipoPersona ?? 'Empresa',
    contactoGenerico: (datos.contactoGenerico ?? '').trim(), nombreContacto: (datos.nombreContacto ?? '').trim(), telefonoContacto: (datos.telefonoContacto ?? '').trim(),
    grupo: datos.grupo || 'Independiente', target: datos.target, numeroExcel: null,
    departamento: datos.departamento, municipio: datos.municipio, zona: datos.zona, unidadNegocio: datos.unidadNegocio || '',
    tipoCliente: datos.tipoCliente, estado: opciones.estado ?? 'Nuevo', cultivos: datos.cultivos ?? [],
    frecuenciaAjustada: null, patronCompra: 'Regular',
    latitud: datos.latitud ?? null, longitud: datos.longitud ?? null, fechaCapturaUbicacion: datos.latitud != null ? ctx.hoy : null,
    fechaRegistro, actualizadoEn: ctx.ahora, version: 1, anonimizadoEn: null, posibleDuplicadoDe: null,
    creadoSinConexion: !ctx.enLinea,
  };
  // SYS-FR-097: el cliente nuevo tiene todas las presentaciones del catálogo en «No codificado»
  const controles = opciones.sinControles ? [] : crearControles(cliente, fechaRegistro, ctx);
  const nuevo = {
    ...estado,
    catalogos: prepararCatalogos(estado, datos),
    clientes: [cliente, ...estado.clientes],
    estadosUso: { ...estado.estadosUso, [cliente.id]: estadoDeUsoInicial(estado.productos) },
    actividades: [...estado.actividades, ...controles],
  };
  nuevo.derivados = ctx.enLinea ? recalcularDerivados(nuevo, ctx.hoy) : nuevo.derivados;
  return exito(nuevo, { dato: cliente, cola: pendiente(ctx, 'clientes', cliente.id, 'crear') });
}

export function editarCliente(estado, { id, ...datos }, ctx) {
  const actual = estado.clientes.find((c) => c.id === id);
  if (!actual) return fallo(estado, 'No se encontró el cliente.');
  const errores = validarCliente({ ...actual, ...datos }, estado, id);
  if (Object.keys(errores).length > 0) return fallo(estado, 'Revisa los campos marcados en rojo.', { errores });
  const cambios = Object.fromEntries(CAMPOS_CLIENTE.filter((k) => k in datos).map((k) => [k, datos[k]]));
  if (cambios.nit != null) cambios.nit = normalizarNIT(cambios.nit);
  const nuevo = {
    ...estado,
    catalogos: prepararCatalogos(estado, { ...actual, ...datos }),
    clientes: reemplazar(estado.clientes, id, tocar(actual, ctx, cambios)),
  };
  nuevo.derivados = ctx.enLinea ? recalcularDerivados(nuevo, ctx.hoy) : nuevo.derivados;
  return exito(nuevo, { cola: pendiente(ctx, 'clientes', id) });
}

// Estado: nuevo / activo / inactivo, a mano en cualquier momento (SYS-FR-012)
export function cambiarEstadoCliente(estado, { id, estado: nuevoEstado }, ctx) {
  const c = estado.clientes.find((x) => x.id === id);
  if (!c) return fallo(estado, 'No se encontró el cliente.');
  return exito({ ...estado, clientes: reemplazar(estado.clientes, id, tocar(c, ctx, { estado: nuevoEstado })) }, { cola: pendiente(ctx, 'clientes', id) });
}

export function cambiarPatronCompra(estado, { id, patron }, ctx) {
  const c = estado.clientes.find((x) => x.id === id);
  if (!c) return fallo(estado, 'No se encontró el cliente.');
  const nuevo = { ...estado, clientes: reemplazar(estado.clientes, id, tocar(c, ctx, { patronCompra: patron })) };
  nuevo.derivados = { ...nuevo.derivados, [id]: { ...nuevo.derivados[id], patron } };
  return exito(nuevo, { cola: pendiente(ctx, 'clientes', id) });
}

// SYS-FR-058: el valor ajustado se usa en lugar del calculado (vacío = volver al calculado)
export function ajustarFrecuencia(estado, { id, dias }, ctx) {
  const c = estado.clientes.find((x) => x.id === id);
  if (!c) return fallo(estado, 'No se encontró el cliente.');
  const valor = dias === '' || dias == null ? null : Number(dias);
  if (valor !== null && (!Number.isInteger(valor) || valor < 1 || valor > 730)) return fallo(estado, 'La frecuencia debe ser un número entero de días entre 1 y 730.');
  return exito({ ...estado, clientes: reemplazar(estado.clientes, id, tocar(c, ctx, { frecuenciaAjustada: valor })) }, { cola: pendiente(ctx, 'clientes', id) });
}

// SYS-FR-092 y 093: guardar, reemplazar o eliminar la ubicación (también sin conexión)
export function guardarUbicacion(estado, { tabla = 'clientes', id, latitud, longitud }, ctx) {
  const lista = tabla === 'prospectos' ? estado.prospectos : estado.clientes;
  const r = lista.find((x) => x.id === id);
  if (!r) return fallo(estado, 'No se encontró el registro.');
  const cambios = latitud == null ? { latitud: null, longitud: null, fechaCapturaUbicacion: null } : { latitud, longitud, fechaCapturaUbicacion: ctx.hoy };
  return exito({ ...estado, [tabla]: reemplazar(lista, id, tocar(r, ctx, cambios)) }, { cola: pendiente(ctx, tabla, id) });
}

/* ------------------------- Estado de uso por presentación ------------------------- */

export function cambiarEstadoUso(estado, { clienteId, productoId, estadoUso }, ctx) {
  if (!ESTADOS_USO.includes(estadoUso)) return fallo(estado, 'El estado de uso debe ser «No codificado», «Sin uso» o «En uso».');
  const actual = estado.estadosUso[clienteId] ?? {};
  return exito({ ...estado, estadosUso: { ...estado.estadosUso, [clienteId]: { ...actual, [productoId]: estadoUso } } }, { cola: pendiente(ctx, 'estadosUso', `${clienteId}:${productoId}`) });
}

// SYS-FR-125: un mismo estado para todas las presentaciones de una finca en una sola acción
export function cambiarEstadoUsoTodos(estado, { clienteId, estadoUso }, ctx) {
  if (!ESTADOS_USO.includes(estadoUso)) return fallo(estado, 'Estado de uso no válido.');
  const todos = Object.fromEntries(estado.productos.map((p) => [p.id, estadoUso]));
  return exito({ ...estado, estadosUso: { ...estado.estadosUso, [clienteId]: todos } }, { cola: pendiente(ctx, 'estadosUso', clienteId) });
}

/* ----------------- Conflictos de sincronización y duplicados ----------------- */

// SYS-FR-123: restaurar el valor que no prevaleció
export function restaurarConflicto(estado, { id }, ctx) {
  const cf = estado.conflictos.find((x) => x.id === id);
  if (!cf) return fallo(estado, 'No se encontró ese conflicto.');
  const lista = estado[cf.tabla];
  const r = lista?.find((x) => x.id === cf.registroId);
  if (!r) return fallo(estado, 'El registro ya no existe.');
  return exito({
    ...estado,
    [cf.tabla]: reemplazar(lista, r.id, tocar(r, ctx, { [cf.campo]: cf.valorDescartado })),
    conflictos: estado.conflictos.map((x) => (x.id === id ? { ...x, restaurado: true } : x)),
  }, { cola: pendiente(ctx, cf.tabla, r.id) });
}

// SYS-FR-124: el RTC decide. Fusionar = pasar todo lo del duplicado al original y retirar el duplicado.
export function fusionarDuplicado(estado, { id }, ctx) {
  const dup = estado.clientes.find((c) => c.id === id);
  const original = dup && estado.clientes.find((c) => c.id === dup.posibleDuplicadoDe);
  if (!dup || !original) return fallo(estado, 'No se encontró el cliente original con el que se fusiona.');
  const mover = (lista) => lista.map((x) => (x.clienteId === id ? { ...x, clienteId: original.id } : x));
  const { [id]: _quitado, ...usos } = estado.estadosUso;
  const nuevo = {
    ...estado,
    clientes: estado.clientes.filter((c) => c.id !== id),
    estadosUso: usos,
    ventas: mover(estado.ventas), actividades: mover(estado.actividades), compromisos: mover(estado.compromisos),
    oportunidades: mover(estado.oportunidades), comprasProyectadas: mover(estado.comprasProyectadas),
    // El documento del duplicado solo pasa si el original no tiene ya uno de ese tipo
    documentos: estado.documentos.flatMap((d) => {
      if (d.clienteId !== id) return [d];
      return estado.documentos.some((o) => o.clienteId === original.id && o.tipoDocumentoId === d.tipoDocumentoId) ? [] : [{ ...d, clienteId: original.id }];
    }),
  };
  nuevo.derivados = recalcularDerivados(nuevo, ctx.hoy);
  return exito(nuevo, { cola: pendiente(ctx, 'clientes', original.id) });
}

export function descartarDuplicado(estado, { id }, ctx) {
  const dup = estado.clientes.find((c) => c.id === id);
  if (!dup) return fallo(estado, 'No se encontró el cliente.');
  // Descartar = quitar la marca; el RTC conserva el registro como un cliente más (no se borra nada solo)
  return exito({ ...estado, clientes: reemplazar(estado.clientes, id, { posibleDuplicadoDe: null }) });
}

/* ================================== ANONIMIZAR ================================== */

export function anonimizar(estado, { tipo, id }, ctx) {
  const r = tipo === 'cliente' ? anonimizarCliente(estado, id, ctx.hoy) : anonimizarProspecto(estado, id, ctx.hoy);
  return exito(r.estado, { dato: { archivosEliminados: r.archivosEliminados }, cola: pendiente(ctx, tipo === 'cliente' ? 'clientes' : 'prospectos', id) });
}

/* ================================== PROSPECTOS ================================== */

export function validarProspecto(datos, estado, idActual = null) {
  const e = {};
  if (!String(datos.nombre ?? '').trim()) e.nombre = 'Escribe el nombre del prospecto.';
  if (!datos.departamento) e.departamento = 'Elige el departamento.';
  if (!datos.municipio) e.municipio = 'Elige el municipio.';
  const nit = String(datos.nit ?? '').trim();
  if (nit && !/^[\d.\-\s]+$/.test(nit)) e.nit = 'El NIT debe tener solo números.';
  if (!e.nombre && !e.municipio && !e.nit) {
    const dup = buscarProspectoDuplicado(estado.prospectos, datos, idActual);
    if (dup) e.nombre = nit ? 'Ya existe un prospecto con ese NIT.' : 'Ya existe un prospecto con ese nombre en ese municipio.';
  }
  return e;
}

export function crearProspecto(estado, datos, ctx) {
  const errores = validarProspecto(datos, estado);
  if (Object.keys(errores).length > 0) return fallo(estado, 'Revisa los campos marcados en rojo.', { errores });
  const p = {
    id: ctx.nuevoId(), nombre: datos.nombre.trim(), nit: normalizarNIT(datos.nit), dv: String(datos.dv ?? '').trim(),
    telefono: (datos.telefono ?? '').trim(), correo: (datos.correo ?? '').trim(), direccion: '',
    departamento: datos.departamento, municipio: datos.municipio, latitud: datos.latitud ?? null, longitud: datos.longitud ?? null,
    modeloNegocio: datos.modeloNegocio || '', sector: datos.sector || '', contactos: [], seguimientos: [], clienteId: null, fechaConversion: null,
    fechaRegistro: ctx.hoy, actualizadoEn: ctx.ahora, version: 1, anonimizadoEn: null, creadoSinConexion: !ctx.enLinea,
  };
  return exito({ ...estado, prospectos: [p, ...estado.prospectos] }, { dato: p, cola: pendiente(ctx, 'prospectos', p.id, 'crear') });
}

// SYS-FR-150: un prospecto convertido no se edita (sus datos se editan en la ficha del cliente)
export function editarProspecto(estado, { id, ...datos }, ctx) {
  const p = estado.prospectos.find((x) => x.id === id);
  if (!p) return fallo(estado, 'No se encontró el prospecto.');
  if (p.clienteId) return fallo(estado, 'Este prospecto ya fue convertido en cliente. Edita sus datos en la ficha del cliente.');
  const errores = validarProspecto({ ...p, ...datos }, estado, id);
  if (Object.keys(errores).length > 0) return fallo(estado, 'Revisa los campos marcados en rojo.', { errores });
  const cambios = { ...datos, nit: normalizarNIT(datos.nit ?? p.nit) };
  return exito({ ...estado, prospectos: reemplazar(estado.prospectos, id, tocar(p, ctx, cambios)) }, { cola: pendiente(ctx, 'prospectos', id) });
}

export function agregarContactoProspecto(estado, { id, nombre, cargo, telefono, correo }, ctx) {
  const p = estado.prospectos.find((x) => x.id === id);
  if (!p) return fallo(estado, 'No se encontró el prospecto.');
  if (!String(nombre ?? '').trim()) return fallo(estado, 'Escribe el nombre de la persona de contacto.');
  const contacto = { id: ctx.nuevoId(), nombre: nombre.trim(), cargo: cargo ?? '', telefono: telefono ?? '', correo: correo ?? '' };
  return exito({ ...estado, prospectos: reemplazar(estado.prospectos, id, tocar(p, ctx, { contactos: [...p.contactos, contacto] })) }, { cola: pendiente(ctx, 'prospectos', id) });
}

// SYS-FR-024: contactos y seguimientos con fecha, en orden cronológico
export function agregarSeguimientoProspecto(estado, { id, fecha, notas }, ctx) {
  const p = estado.prospectos.find((x) => x.id === id);
  if (!p) return fallo(estado, 'No se encontró el prospecto.');
  if (!String(notas ?? '').trim()) return fallo(estado, 'Escribe qué se habló o qué se acordó.');
  const s = { id: ctx.nuevoId(), fecha: fecha || ctx.hoy, notas: notas.trim() };
  const seguimientos = [...p.seguimientos, s].sort((a, b) => a.fecha.localeCompare(b.fecha));
  return exito({ ...estado, prospectos: reemplazar(estado.prospectos, id, tocar(p, ctx, { seguimientos })) }, { cola: pendiente(ctx, 'prospectos', id) });
}

// SYS-FR-025, 056, 158 y 159: convertir en cliente conservando datos, contactos, seguimientos y visitas
export function convertirProspecto(estado, { id, datos, fechaConversion }, ctx) {
  const p = estado.prospectos.find((x) => x.id === id);
  if (!p) return fallo(estado, 'No se encontró el prospecto.');
  if (p.clienteId) return fallo(estado, 'Este prospecto ya fue convertido en cliente.');
  const fecha = fechaConversion || ctx.hoy;
  if (fecha > ctx.hoy) return fallo(estado, 'La fecha de conversión no puede ser futura.');
  const base = {
    contactoGenerico: p.telefono || p.correo, nombreContacto: p.contactos[0]?.nombre ?? '', telefonoContacto: p.contactos[0]?.telefono ?? '',
    latitud: p.latitud, longitud: p.longitud, ...datos,
  };
  const r = crearCliente(estado, base, ctx, { fechaRegistro: fecha });
  if (!r.ok) {
    // SYS-FR-158: mismo NIT + misma finca → no se completa hasta cambiar la finca
    return r.errores?.nombre?.includes('NIT y esa misma finca')
      ? fallo(estado, 'Ya existe un cliente con ese NIT y esa finca. Cambia la finca para completar la conversión.', { errores: r.errores })
      : r;
  }
  const cliente = r.dato;
  const nuevo = {
    ...r.estado,
    prospectos: reemplazar(r.estado.prospectos, id, tocar(p, ctx, { clienteId: cliente.id, fechaConversion: fecha })),
    // Las visitas del prospecto pasan al cliente
    actividades: r.estado.actividades.map((a) => (a.prospectoId === id ? { ...a, prospectoId: null, clienteId: cliente.id } : a)),
  };
  const nitExiste = estado.clientes.some((c) => !c.anonimizadoEn && normalizarNIT(c.nit) === normalizarNIT(base.nit));
  return exito(nuevo, { dato: cliente, avisos: nitExiste ? ['Ese NIT ya existía: se agregó como una finca nueva del mismo NIT.'] : [], cola: pendiente(ctx, 'prospectos', id, 'convertir') });
}

/* ================================== DOCUMENTOS ================================== */

// SYS-FR-014, 015: un documento por tipo y por cliente; nombre genérico «Documento N» sin el nombre original
export function guardarDocumento(estado, { clienteId, tipoDocumentoId, formato, tamano, archivoId, nota }, ctx) {
  const existente = estado.documentos.find((d) => d.clienteId === clienteId && d.tipoDocumentoId === tipoDocumentoId);
  const delCliente = estado.documentos.filter((d) => d.clienteId === clienteId);
  const siguiente = Math.max(0, ...delCliente.map((d) => Number(String(d.nombre).replace(/\D/g, '')) || 0)) + 1;
  if (existente) {
    const doc = { ...existente, formato, tamano, archivoId, fechaCarga: ctx.hoy, nota: nota ?? existente.nota };
    return exito({ ...estado, documentos: estado.documentos.map((d) => (d.id === existente.id ? doc : d)) }, { dato: { doc, archivoAnterior: existente.archivoId } });
  }
  const doc = { id: ctx.nuevoId(), clienteId, tipoDocumentoId, nombre: `Documento ${siguiente}`, nota: nota ?? '', formato, tamano, fechaCarga: ctx.hoy, archivoId };
  return exito({ ...estado, documentos: [...estado.documentos, doc] }, { dato: { doc, archivoAnterior: null } });
}

export function eliminarDocumento(estado, { id }) {
  const d = estado.documentos.find((x) => x.id === id);
  if (!d) return fallo(estado, 'No se encontró el documento.');
  return exito({ ...estado, documentos: estado.documentos.filter((x) => x.id !== id) }, { dato: { archivoAnterior: d.archivoId } });
}

export function editarNotaDocumento(estado, { id, nota }) {
  return exito({ ...estado, documentos: reemplazar(estado.documentos, id, { nota: String(nota ?? '').slice(0, 255) }) });
}

/* ================================== PRODUCTOS ================================== */

// SYS-FR-045 y 097: producto nuevo con una presentación; se crea su estado de uso en todos los clientes
export function agregarProducto(estado, datos, ctx) {
  const nombre = String(datos.nombre ?? '').trim();
  const presentacion = String(datos.presentacion ?? '').trim();
  if (!nombre) return fallo(estado, 'Escribe el nombre del producto.');
  if (!presentacion) return fallo(estado, 'Escribe la presentación (por ejemplo «Botella 1 L»).');
  const contenido = Number(datos.contenido);
  if (!(contenido > 0)) return fallo(estado, 'El contenido de la presentación debe ser un número mayor a 0.');
  const referencia = String(datos.referencia ?? '').trim() || `${nombre.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-5)}`;
  if (estado.productos.some((p) => p.referencia.toLowerCase() === referencia.toLowerCase())) return fallo(estado, 'Ya existe un producto con esa referencia.');
  if (estado.productos.some((p) => normalizarFinca(p.nombre) === normalizarFinca(nombre) && normalizarFinca(p.presentacion) === normalizarFinca(presentacion))) {
    return fallo(estado, 'Ese producto ya tiene esa presentación en el catálogo.');
  }
  const producto = {
    id: ctx.nuevoId(), referencia, nombre, presentacion, contenido,
    unidad: UNIDADES_MEDIDA.includes(datos.unidad) ? datos.unidad : unidadInicial(nombre),
    precio: datos.precio === '' || datos.precio == null ? null : Number(datos.precio), actualizadoEn: ctx.ahora, version: 1,
  };
  const usos = Object.fromEntries(Object.entries(estado.estadosUso).map(([c, m]) => [c, { ...m, [producto.id]: ESTADOS_USO[0] }]));
  return exito({ ...estado, productos: [...estado.productos, producto], estadosUso: usos }, { dato: producto, cola: pendiente(ctx, 'productos', producto.id, 'crear') });
}

// SYS-FR-046, 047 y 074: precio (también sin conexión). Si había ventas «sin valor» se ofrece valorarlas.
export function cambiarPrecio(estado, { id, precio }, ctx) {
  const p = estado.productos.find((x) => x.id === id);
  if (!p) return fallo(estado, 'No se encontró el producto.');
  const valor = precio === '' || precio == null ? null : Number(precio);
  if (valor !== null && (Number.isNaN(valor) || valor < 0)) return fallo(estado, 'Escribe un precio válido (un número mayor o igual a 0).');
  const ofrecer = valor !== null && p.precio == null ? ventasSinValorDe(estado.ventas, id).length : 0;
  return exito({ ...estado, productos: reemplazar(estado.productos, id, tocar(p, ctx, { precio: valor })) }, { dato: { ventasSinValor: ofrecer }, cola: pendiente(ctx, 'productos', id) });
}

export function valorarVentasSinValor(estado, { productoId }, ctx) {
  const p = estado.productos.find((x) => x.id === productoId);
  if (!p || p.precio == null) return fallo(estado, 'La presentación todavía no tiene precio.');
  return exito({ ...estado, ventas: valorarVentas(estado.ventas, productoId, p.precio, ctx.ahora) }, { cola: pendiente(ctx, 'ventas', productoId) });
}

// SYS-FR-160: la unidad se elige del catálogo (también sin conexión)
export function cambiarUnidad(estado, { id, unidad }, ctx) {
  if (!UNIDADES_MEDIDA.includes(unidad)) return fallo(estado, 'La unidad debe ser litro, kilogramo o metro.');
  const p = estado.productos.find((x) => x.id === id);
  if (!p) return fallo(estado, 'No se encontró el producto.');
  return exito({ ...estado, productos: reemplazar(estado.productos, id, tocar(p, ctx, { unidad, unidadEditada: true })) }, { cola: pendiente(ctx, 'productos', id) });
}

/* ================================== VENTAS ================================== */

// SYS-FR-012 y 048: registrar una venta. Pasa el cliente a «activo» y el producto a «en uso» avisando al RTC.
export function registrarVenta(estado, { clienteId, productoId, cantidad, fecha, oportunidadId = null }, ctx) {
  const cliente = estado.clientes.find((c) => c.id === clienteId);
  const producto = estado.productos.find((p) => p.id === productoId);
  if (!cliente || !producto) return fallo(estado, 'Elige el cliente y el producto.');
  if (!(Number(cantidad) > 0)) return fallo(estado, 'La cantidad debe ser un número mayor a 0 (en envases).');
  if (!fecha || fecha > ctx.hoy) return fallo(estado, 'La fecha de la venta no puede estar vacía ni ser futura.');
  const venta = { ...armarVenta({ id: ctx.nuevoId(), clienteId, producto, cantidad, fecha, oportunidadId, ...semanaDe(fecha), ahora: ctx.ahora }), pendienteSync: !ctx.enLinea };
  const avisos = [];
  let clientes = estado.clientes;
  if (cliente.estado === 'Inactivo') {
    clientes = reemplazar(clientes, clienteId, tocar(cliente, ctx, { estado: 'Activo' }));
    avisos.push(`${cliente.nombre} estaba inactivo y pasó a «Activo» por esta venta.`);
  } else if (cliente.estado === 'Nuevo') {
    clientes = reemplazar(clientes, clienteId, tocar(cliente, ctx, { estado: 'Activo' }));
  }
  let usos = estado.estadosUso;
  const usoActual = estado.estadosUso[clienteId]?.[productoId] ?? ESTADOS_USO[0];
  if (usoActual !== 'En uso') {
    usos = { ...usos, [clienteId]: { ...(usos[clienteId] ?? {}), [productoId]: 'En uso' } };
    avisos.push(`«${producto.nombre} · ${producto.presentacion}» estaba «${usoActual}» para este cliente y pasó a «En uso».`);
  }
  if (venta.valorTotal == null) avisos.push('La presentación no tiene precio: la venta quedó «sin valor» hasta que digites el precio en el catálogo.');
  const nuevo = { ...estado, ventas: [venta, ...estado.ventas], clientes, estadosUso: usos };
  nuevo.derivados = ctx.enLinea ? recalcularDerivados(nuevo, ctx.hoy) : nuevo.derivados;
  return exito(nuevo, { dato: venta, avisos, cola: pendiente(ctx, 'ventas', venta.id, 'crear') });
}

// SYS-FR-147
export function editarVenta(estado, { id, fecha, productoId, cantidad }, ctx) {
  const v = estado.ventas.find((x) => x.id === id);
  if (!v) return fallo(estado, 'No se encontró la venta.');
  if (v.anuladaEn) return fallo(estado, 'Una venta anulada no se puede editar.');
  if (cantidad != null && !(Number(cantidad) > 0)) return fallo(estado, 'La cantidad debe ser un número mayor a 0.');
  const f = fecha ?? v.fecha;
  if (f > ctx.hoy) return fallo(estado, 'La fecha de la venta no puede ser futura.');
  const producto = productoId ? estado.productos.find((p) => p.id === productoId) : null;
  const nueva = { ...editarVentaDominio(v, { fecha: f, productoId, cantidad }, producto, semanaDe(f).semana, ctx.ahora), pendienteSync: !ctx.enLinea };
  const nuevo = { ...estado, ventas: reemplazar(estado.ventas, id, nueva) };
  nuevo.derivados = ctx.enLinea ? recalcularDerivados(nuevo, ctx.hoy) : nuevo.derivados;
  return exito(nuevo, { dato: nueva, cola: pendiente(ctx, 'ventas', id) });
}

// Una venta anulada NO se elimina: queda visible con la marca «anulada» y la fecha (SYS-FR-147)
export function anularVenta(estado, { id }, ctx) {
  const v = estado.ventas.find((x) => x.id === id);
  if (!v) return fallo(estado, 'No se encontró la venta.');
  if (v.anuladaEn) return fallo(estado, 'Esa venta ya está anulada.');
  const nuevo = { ...estado, ventas: reemplazar(estado.ventas, id, { ...tocar(v, ctx), anuladaEn: ctx.hoy, pendienteSync: !ctx.enLinea }) };
  nuevo.derivados = ctx.enLinea ? recalcularDerivados(nuevo, ctx.hoy) : nuevo.derivados;
  return exito(nuevo, { cola: pendiente(ctx, 'ventas', id) });
}

/* ========================== OPORTUNIDADES Y COMPROMISOS ========================== */

export function crearOportunidad(estado, { clienteId, productoId, cantidad }, ctx) {
  if (!clienteId || !productoId) return fallo(estado, 'Elige el cliente y el producto.');
  if (!(Number(cantidad) > 0)) return fallo(estado, 'La cantidad potencial debe ser un número mayor a 0 (en envases).');
  // SYS-FR-034: se puede crear con el producto en cualquier estado de uso
  const o = { id: ctx.nuevoId(), clienteId, productoId, estado: 'Abierta', cantidad: Number(cantidad), actividadId: null, fecha: ctx.hoy, actualizadoEn: ctx.ahora, version: 1 };
  return exito({ ...estado, oportunidades: [o, ...estado.oportunidades] }, { dato: o, cola: pendiente(ctx, 'oportunidades', o.id, 'crear') });
}

// SYS-FR-149
export function editarOportunidad(estado, { id, productoId, cantidad }, ctx) {
  const o = estado.oportunidades.find((x) => x.id === id);
  if (!o) return fallo(estado, 'No se encontró la oportunidad.');
  if (cantidad != null && !(Number(cantidad) > 0)) return fallo(estado, 'La cantidad potencial debe ser un número mayor a 0.');
  return exito({ ...estado, oportunidades: reemplazar(estado.oportunidades, id, tocar(o, ctx, { productoId: productoId ?? o.productoId, cantidad: cantidad != null ? Number(cantidad) : o.cantidad })) }, { cola: pendiente(ctx, 'oportunidades', id) });
}

// SYS-FR-036: marcarla «convertida en venta» NO crea una venta (la venta se registra aparte)
export function cambiarEstadoOportunidad(estado, { id, estado: nuevoEstado }, ctx) {
  const o = estado.oportunidades.find((x) => x.id === id);
  if (!o) return fallo(estado, 'No se encontró la oportunidad.');
  return exito({ ...estado, oportunidades: reemplazar(estado.oportunidades, id, tocar(o, ctx, { estado: nuevoEstado })) }, { cola: pendiente(ctx, 'oportunidades', id) });
}

export function crearCompromiso(estado, datos, ctx) {
  const cliente = estado.clientes.find((c) => c.id === datos.clienteId);
  if (!cliente) return fallo(estado, 'Elige el cliente del compromiso.');
  const error = validarCompromiso(datos);
  if (error) return fallo(estado, error);
  const porSemana = !datos.fecha;
  const id = ctx.nuevoId();
  let actividades = estado.actividades;
  let seguimientoId = null;
  // SYS-FR-039: actividad de seguimiento vinculada al compromiso
  if (datos.seguimientoFecha) {
    if (datos.seguimientoFecha < ctx.hoy) return fallo(estado, 'La fecha del seguimiento no puede ser anterior a hoy.');
    seguimientoId = ctx.nuevoId();
    actividades = [...actividades, {
      id: seguimientoId, tipo: 'Seguimiento', clienteId: datos.clienteId, prospectoId: null, estado: 'Programada', resultado: null, origenId: null,
      fecha: datos.seguimientoFecha, hora: '', ...semanaDe(datos.seguimientoFecha), objetivo: `Seguimiento del compromiso: ${datos.tipo}`, notas: '',
      fechaRealizacion: null, conConflicto: false, modificadoEn: null, compromisoId: id, actualizadoEn: ctx.ahora, version: 1,
    }];
  }
  const k = {
    id, clienteId: datos.clienteId, productoId: productoPermitido(datos.tipo) ? datos.productoId || null : null, tipo: datos.tipo,
    estado: 'Pendiente', seguimientoId, descripcion: datos.descripcion.trim(), observaciones: (datos.observaciones ?? '').trim(),
    fecha: porSemana ? null : datos.fecha, semana: porSemana ? Number(datos.semana) : null, anio: porSemana ? Number(datos.anio) : null,
    actualizadoEn: ctx.ahora, version: 1,
  };
  return exito({ ...estado, compromisos: [k, ...estado.compromisos], actividades }, { dato: k, cola: pendiente(ctx, 'compromisos', id, 'crear') });
}

// SYS-FR-149: conserva el estado y aplica las reglas de producto
export function editarCompromiso(estado, { id, ...datos }, ctx) {
  const k = estado.compromisos.find((x) => x.id === id);
  if (!k) return fallo(estado, 'No se encontró el compromiso.');
  const mezcla = { ...k, ...datos };
  const error = validarCompromiso({ ...mezcla, semana: mezcla.fecha ? null : mezcla.semana });
  if (error) return fallo(estado, error);
  const porSemana = !mezcla.fecha;
  return exito({
    ...estado,
    compromisos: reemplazar(estado.compromisos, id, tocar(k, ctx, {
      tipo: mezcla.tipo, productoId: productoPermitido(mezcla.tipo) ? mezcla.productoId || null : null, descripcion: mezcla.descripcion.trim(),
      observaciones: (mezcla.observaciones ?? '').trim(), fecha: porSemana ? null : mezcla.fecha, semana: porSemana ? Number(mezcla.semana) : null, anio: porSemana ? Number(mezcla.anio) : null,
    })),
  }, { cola: pendiente(ctx, 'compromisos', id) });
}

export function cambiarEstadoCompromiso(estado, { id, estado: nuevoEstado }, ctx) {
  const k = estado.compromisos.find((x) => x.id === id);
  if (!k) return fallo(estado, 'No se encontró el compromiso.');
  return exito({ ...estado, compromisos: reemplazar(estado.compromisos, id, tocar(k, ctx, { estado: nuevoEstado })) }, { cola: pendiente(ctx, 'compromisos', id) });
}

/* ================================ COMPRAS PROYECTADAS ================================ */

// SYS-FR-053 y 138: una por cliente, producto, año y mes. Al cambiar el mes se recalculan los recordatorios (son derivados).
export function guardarCompraProyectada(estado, { id, clienteId, productoId, anio, mes, cantidad }, ctx) {
  if (!clienteId || !productoId) return fallo(estado, 'Elige el cliente y el producto.');
  if (!(Number(cantidad) > 0)) return fallo(estado, 'La cantidad proyectada debe ser un número mayor a 0 (en envases).');
  if (!(Number(mes) >= 1 && Number(mes) <= 12) || !(Number(anio) >= 2000)) return fallo(estado, 'Elige el mes y el año de la compra proyectada.');
  const repetida = estado.comprasProyectadas.find((x) => x.id !== id && x.clienteId === clienteId && x.productoId === productoId && Number(x.anio) === Number(anio) && Number(x.mes) === Number(mes));
  if (repetida) return fallo(estado, 'Ya hay una compra proyectada de ese producto para ese cliente en ese mes. Edítala en lugar de crear otra.');
  if (id) {
    const actual = estado.comprasProyectadas.find((x) => x.id === id);
    if (!actual) return fallo(estado, 'No se encontró la compra proyectada.');
    return exito({ ...estado, comprasProyectadas: reemplazar(estado.comprasProyectadas, id, tocar(actual, ctx, { productoId, anio: Number(anio), mes: Number(mes), cantidad: Number(cantidad) })) }, { cola: pendiente(ctx, 'comprasProyectadas', id) });
  }
  const nueva = { id: ctx.nuevoId(), clienteId, productoId, anio: Number(anio), mes: Number(mes), cantidad: Number(cantidad), actualizadoEn: ctx.ahora, version: 1 };
  return exito({ ...estado, comprasProyectadas: [...estado.comprasProyectadas, nueva] }, { dato: nueva, cola: pendiente(ctx, 'comprasProyectadas', nueva.id, 'crear') });
}

export function eliminarCompraProyectada(estado, { id }, ctx) {
  return exito({ ...estado, comprasProyectadas: estado.comprasProyectadas.filter((x) => x.id !== id) }, { cola: pendiente(ctx, 'comprasProyectadas', id, 'eliminar') });
}

/* ================================== PERFIL Y SISTEMA ================================== */

// SYS-FR-059 y 094: tolerancia del seguimiento de 0 a 100 %, con conexión
export function cambiarTolerancia(estado, { tolerancia }) {
  const t = Number(tolerancia);
  if (tolerancia === '' || Number.isNaN(t) || t < 0 || t > 100) return fallo(estado, 'La tolerancia debe ser un número entre 0 y 100.');
  return exito({ ...estado, perfil: { ...estado.perfil, tolerancia: t } });
}

export function marcarRecordatorioLeido(estado, { id }) {
  if (estado.recordatoriosLeidos.includes(id)) return exito(estado);
  return exito({ ...estado, recordatoriosLeidos: [...estado.recordatoriosLeidos, id] });
}

export { TIPOS_DOCUMENTO_INICIALES, hoyISO, numeroSemana, anioSemanaIso };
