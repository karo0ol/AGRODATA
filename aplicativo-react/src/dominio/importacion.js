// Importación del Excel del RTC (M7 · SYS-FR-064 a 070, 088 a 090, 099, 100, 114 a 116, 126, 130, 131, 134, 140, 143, 145, 156, 161).
//
// Flujo:  filas del Excel → analizarImportacion()  → vista previa con DECISIONES pendientes
//                         → el RTC decide          → aplicarImportacion() → nuevo estado
//
// Mientras el RTC no decida, cada caso usa su valor por defecto (que es siempre el más seguro:
// omitir, conservar lo existente). Esos casos se cuentan como «por resolver» en la vista previa.
//
// ⚠ ENCABEZADOS: el SyRS no lista todos los encabezados del Excel. Los que sí nombra son NIT, FINCA,
// CIUDAD, ZONA, GRUPO/INDEPENDIENTE, ESTADO, OPORTUNIDAD, las 3 variantes de la columna de compromiso,
// RESULTADO DE LA ACTIVIDAD, SEMANA N, FECHA VENTA y CANT VENTA. El resto (PRODUCTO, PRESENTACION,
// V/R UNITARIO, VALOR TOTAL, DV…) son suposiciones razonables: si tu Excel los llama distinto, cámbialos
// SOLO en el objeto COLUMNAS (cada columna acepta varios nombres).

import { normalizarEncabezado, normalizarNIT, normalizarFinca, normalizarTexto, calcularDV, pareceNombreDePersona } from '../utils/texto.js';
import { numeroSemana, anioSemanaIso, lunesDeSemanaIso, hoyISO } from '../utils/fechas.js';
import { buscarMunicipio } from '../data/divipola.js';
import { unidadInicial } from '../data/catalogos.js';
import { calcularValor } from '../utils/calculos.js';

export const COLUMNAS = {
  numero: ['NUMERO'],
  rtc: ['REPRESENTANTE TECNICO COMERCIAL', 'RTC'],
  nit: ['NIT'],
  dv: ['DV'],
  finca: ['FINCA'],
  ciudad: ['CIUDAD'],
  zona: ['ZONA'],
  grupo: ['GRUPO/INDEPENDIENTE'],
  producto: ['PRODUCTO'],
  presentacion: ['PRESENTACION'],
  estadoUso: ['ESTADO'],
  oportunidad: ['OPORTUNIDAD'],
  fechaActividad: ['SEMANA N'],
  resultado: ['RESULTADO DE LA ACTIVIDAD'],
  semanaCompromiso: ['SEMANA DE COMPROMISO', 'ACCION/COMPROMISO', 'SEMANA ACCION/COMPROMISO'],   // SYS-FR-064: tres nombres
  fechaVenta: ['FECHA VENTA'],
  cantVenta: ['CANT VENTA'],
  valorUnitario: ['V/R UNITARIO', 'VALOR UNITARIO'],
  valorTotal: ['VALOR TOTAL', 'V/R TOTAL'],
};
export const OBLIGATORIAS = ['nit', 'finca', 'ciudad', 'producto', 'presentacion'];

/* ------------------------------ lectura de celdas ------------------------------ */

const txt = (v) => String(v ?? '').trim();
const pad = (n) => String(n).padStart(2, '0');

export function aNumero(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  let t = String(v ?? '').replace(/[^0-9,.-]/g, '');
  if (t === '') return null;
  if (t.includes(',') && t.includes('.')) t = t.replace(/\./g, '').replace(',', '.');
  else if (t.includes(',')) t = t.replace(',', '.');
  const n = Number(t);
  return Number.isNaN(n) ? null : n;
}

// Excel guarda las fechas como número de serie; también se aceptan Date, AAAA-MM-DD y DD/MM/AAAA
export function aFecha(v) {
  if (v instanceof Date && !Number.isNaN(v.getTime())) return `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())}`;
  if (typeof v === 'number' && v > 20000 && v < 80000) {
    const d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 86400000);
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  }
  const t = txt(v);
  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return valida(m[1], m[2], m[3]);
  m = t.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  return m ? valida(m[3], pad(m[2]), pad(m[1])) : '';
}
function valida(a, m, d) {
  const f = new Date(Number(a), Number(m) - 1, Number(d));
  return f.getFullYear() === Number(a) && f.getMonth() === Number(m) - 1 && f.getDate() === Number(d) ? `${a}-${m}-${d}` : '';
}

export function normalizarUso(v) {
  const t = normalizarTexto(v);
  if (!t) return null;
  if (t.includes('codific')) return 'No codificado';
  if (t === 'sin uso') return 'Sin uso';
  if (t === 'en uso') return 'En uso';
  return null;
}

// «Bulto 50 kg» → 50 ; «Botella 1 L» → 1 ; «Bolsa 500 g» → 0.5
function contenidoDe(presentacion) {
  const m = String(presentacion).match(/(\d+(?:[.,]\d+)?)\s*(kg|g|l|lt|ml|m)\b/i);
  if (!m) return 1;
  const n = Number(m[1].replace(',', '.'));
  const u = m[2].toLowerCase();
  return u === 'g' || u === 'ml' ? n / 1000 : n;
}

/* ------------------------------ encabezados (SYS-FR-064) ------------------------------ */

// Devuelve { ok, error, mapa:{ clave: encabezadoOriginal } , filas:[{clave: valor}] }
export function leerEncabezados(filasCrudas) {
  if (!filasCrudas.length) return { ok: false, error: 'El archivo no tiene filas para importar.' };
  const originales = Object.keys(filasCrudas[0]);
  const normalizados = Object.fromEntries(originales.map((o) => [normalizarEncabezado(o), o]));
  const mapa = {};
  for (const [clave, nombres] of Object.entries(COLUMNAS)) {
    const hallado = nombres.find((n) => normalizados[normalizarEncabezado(n)]);
    if (hallado) mapa[clave] = normalizados[normalizarEncabezado(hallado)];
  }
  const faltan = OBLIGATORIAS.filter((k) => !mapa[k]);
  if (faltan.length) {
    return { ok: false, error: `El archivo no tiene el formato del Excel del RTC. Faltan estas columnas: ${faltan.map((k) => COLUMNAS[k][0]).join(', ')}. Revisa que los encabezados sean los de tu archivo predeterminado.` };
  }
  const filas = filasCrudas.map((f) => Object.fromEntries(Object.entries(mapa).map(([k, o]) => [k, f[o]])));
  return { ok: true, mapa, filas };
}

/* ------------------------------ análisis ------------------------------ */

const claveVenta = (clienteId, productoId, semana, fecha) => [clienteId, productoId, semana, fecha].join('|');

/**
 * @param filas   filas ya mapeadas por leerEncabezados
 * @param estado  almacén actual del RTC
 * @param opciones { anio?: número elegido por el RTC cuando el archivo no lo permite deducir }
 */
export function analizarImportacion(filas, estado, ctx, opciones = {}) {
  const hoy = ctx.hoy ?? hoyISO();
  const ops = [];                 // operaciones a aplicar (cada una con su acción y, si aplica, su decisión)
  const decisiones = [];
  const filasVista = [];
  const avisosGenerales = [];
  const grupos = new Set(estado.catalogos.grupos.map((g) => g.toLowerCase()));
  const zonas = new Set(estado.catalogos.zonas.map((z) => z.toLowerCase()));
  const gruposNuevos = []; const zonasNuevas = [];
  const clientesDelArchivo = new Map();        // llave → { datos, filas:[i] }
  const productosDelArchivo = new Map();       // llave nombre|presentación → datos
  const decId = (t, k) => `${t}:${k}`;
  const agregarDecision = (d) => { if (!decisiones.some((x) => x.id === d.id)) decisiones.push(d); };

  // ---- Año de las semanas (SYS-FR-100): de las fechas del archivo; si no hay o no coinciden, se pregunta ----
  const fechasArchivo = filas.flatMap((f) => [aFecha(f.fechaActividad), aFecha(f.fechaVenta)]).filter(Boolean);
  const anios = [...new Set(fechasArchivo.map((f) => f.slice(0, 4)))];
  const anioDetectado = anios.length === 1 ? Number(anios[0]) : null;
  const anio = anioDetectado ?? opciones.anio ?? null;
  const preguntarAnio = anioDetectado === null && !opciones.anio && filas.some((f) => esSemana(f.semanaCompromiso));

  // ---- Texto idéntico repetido en todas las filas de un mismo «SEMANA N» (SYS-FR-090) ----
  const porFechaAct = new Map();
  filas.forEach((f) => {
    const fecha = aFecha(f.fechaActividad); const t = txt(f.resultado);
    if (!fecha || !t) return;
    (porFechaAct.get(fecha) ?? porFechaAct.set(fecha, []).get(fecha)).push({ t, nit: normalizarNIT(f.nit), finca: normalizarFinca(f.finca) });
  });
  const actividadesRTC = [];
  const fechasActividadRTC = new Set();
  for (const [fecha, lista] of porFechaAct) {
    const clientes = new Set(lista.map((x) => x.nit + '|' + x.finca));
    const distintos = new Set(lista.map((x) => normalizarTexto(x.t)));
    if (lista.length >= 2 && clientes.size >= 2 && distintos.size === 1) {
      const texto = lista[0].t;
      const tipo = /vacaci/i.test(texto) ? 'Vacaciones' : 'Congreso';
      const yaExiste = estado.actividades.some((a) => (a.tipo === 'Congreso' || a.tipo === 'Vacaciones') && a.fecha === fecha && normalizarTexto(a.objetivo) === normalizarTexto(texto));
      actividadesRTC.push({ fecha, texto, tipo, motivo: `El mismo texto se repite en las ${lista.length} filas de esa semana: se importa una sola vez como ${tipo.toLowerCase()} de tu agenda, no como visita de cada cliente.`, yaExiste });
      fechasActividadRTC.add(fecha);
      ops.push({ tipo: 'actividadRTC', accion: yaExiste ? 'omitir' : 'nuevo', datos: { tipo, fecha, descripcion: texto } });
    }
  }

  let textosSinFecha = 0;
  const visitasPorLlave = new Map();           // clienteKey|fecha → { notas:[], filas:[] }
  const ventasPorLlave = new Map();            // clienteKey|productoKey|fecha → [ { i, ... } ]
  const usoPorLlave = new Map();               // clienteKey|productoKey → [ { i, uso, tieneVenta } ]
  const avisosNombres = [];

  filas.forEach((f, i) => {
    const fila = i + 2;
    const vista = { fila, finca: txt(f.finca), nit: txt(f.nit), producto: txt(f.producto), estado: 'Nueva', detalle: [], avisos: [] };
    filasVista.push(vista);
    const err = (m) => { vista.estado = 'Con error'; vista.detalle.push(m); };

    // ----- NIT (SYS-FR-134) -----
    const nitTxt = txt(f.nit);
    const partes = nitTxt.split('-');
    const nit = normalizarNIT(nitTxt);
    const dv = txt(f.dv) || (partes[1] ? partes[1].replace(/\D/g, '') : '');
    if (!nit) err('Falta el NIT.');
    else if (!/^[\d.\-\s]+$/.test(nitTxt) || nit.length < 6 || nit.length > 11) err('El NIT tiene un formato no válido (solo números).');
    else if (dv && calcularDV(nit) !== dv) err(`El dígito de verificación no coincide con el NIT (debería ser ${calcularDV(nit)}).`);

    // ----- Municipio y departamento (SYS-FR-088) -----
    const ciudad = txt(f.ciudad);
    const zonaArchivo = txt(f.zona);
    let municipio = null; let departamento = null;
    const candidatos = buscarMunicipio(ciudad, normalizarTexto);
    const decMun = decId('municipio', normalizarTexto(ciudad));
    const elegido = opciones.decisiones?.[decMun];
    if (candidatos.length === 1) ({ municipio, departamento } = candidatos[0]);
    else if (candidatos.length > 1) {
      const porZona = candidatos.filter((c) => normalizarTexto(estado.catalogos.zonaPorMunicipio[`${c.departamento}|${c.municipio}`] ?? '') === normalizarTexto(zonaArchivo));
      if (porZona.length === 1) ({ municipio, departamento } = porZona[0]);
    }
    if (!municipio && elegido && elegido !== '__pendiente') {
      const c = (candidatos.length ? candidatos : []).find((x) => x.departamento === elegido);
      municipio = c?.municipio ?? ciudad; departamento = elegido;
    }
    if (!municipio && !vista.estado.startsWith('Con')) {
      vista.estado = 'Con error';
      vista.detalle.push(candidatos.length > 1 ? `El municipio «${ciudad}» existe en varios departamentos y la zona no lo resuelve: elige el departamento.` : `El municipio «${ciudad}» no existe en el catálogo: elígelo de la lista.`);
      agregarDecision({ id: decMun, tipo: 'municipio', titulo: `Municipio «${ciudad}»`, descripcion: 'No se pudo asignar el departamento. Elige el departamento correcto o corrige el Excel.',
        opciones: (candidatos.length ? candidatos.map((c) => c.departamento) : []).map((d) => ({ valor: d, etiqueta: d })), defecto: '__pendiente', filas: [fila] });
    }

    // ----- Finca (SYS-FR-069) -----
    let finca = txt(f.finca);
    if (!finca && nit && !vista.estado.startsWith('Con')) {
      const existentes = estado.clientes.filter((c) => !c.anonimizadoEn && normalizarNIT(c.nit) === nit);
      const id = decId('fincaVacia', `${fila}`);
      agregarDecision({ id, tipo: 'fincaVacia', titulo: `Fila ${fila}: finca vacía (NIT ${nit})`, descripcion: 'La fila no trae finca. Decide a qué finca pertenece.',
        opciones: [...existentes.map((c) => ({ valor: `existente:${c.id}`, etiqueta: `Es de la finca existente «${c.nombre}»` })), { valor: 'nueva', etiqueta: 'Crear una finca nueva (con el nombre de la ciudad)' }, { valor: 'omitir', etiqueta: 'Omitir esta fila' }],
        defecto: 'omitir', filas: [fila] });
      const d = opciones.decisiones?.[id] ?? 'omitir';
      if (d === 'omitir') { vista.estado = 'Por resolver'; vista.detalle.push('Finca vacía: se omite mientras no decidas.'); return; }
      if (d === 'nueva') finca = `${ciudad} (finca nueva)`;
      else { const c = estado.clientes.find((x) => `existente:${x.id}` === d); finca = c?.nombre ?? ''; }
    }
    if (vista.estado === 'Con error') return;

    const claveCli = `${nit}|${normalizarFinca(finca)}`;
    if (!clientesDelArchivo.has(claveCli)) {
      clientesDelArchivo.set(claveCli, { nit, dv, nombre: finca, departamento, municipio, zonaArchivo, grupo: txt(f.grupo), numero: txt(f.numero), filas: [] });
    }
    clientesDelArchivo.get(claveCli).filas.push(fila);

    // ----- Producto (SYS-FR-066: por nombre y presentación) -----
    const claveProd = `${normalizarFinca(f.producto)}|${normalizarFinca(f.presentacion)}`;
    const prodNombre = txt(f.producto); const prodPres = txt(f.presentacion);
    if (!prodNombre) { err('Falta el producto.'); return; }
    if (!productosDelArchivo.has(claveProd)) productosDelArchivo.set(claveProd, { nombre: prodNombre, presentacion: prodPres });

    // ----- Estado de uso (SYS-FR-099, 126, 140) -----
    const uso = normalizarUso(f.estadoUso);
    // ----- Venta (SYS-FR-070) -----
    const fechaVenta = aFecha(f.fechaVenta); const cantVenta = aNumero(f.cantVenta);
    let venta = null;
    if (txt(f.fechaVenta) || txt(f.cantVenta)) {
      const problemas = [];
      if (!fechaVenta) problemas.push('la fecha de la venta no tiene un formato válido');
      else if (fechaVenta > hoy) problemas.push('la fecha de la venta es futura');
      if (cantVenta === null || cantVenta <= 0) problemas.push('la cantidad debe ser un número mayor a 0');
      if (problemas.length) vista.avisos.push(`Venta no importada: ${problemas.join(' y ')}.`);
      else {
        const unit = aNumero(f.valorUnitario); const total = aNumero(f.valorTotal);
        if (unit != null && total != null && Math.abs(unit * cantVenta - total) > 1) vista.avisos.push(`El valor calculado (${(unit * cantVenta).toLocaleString('es-CO')}) no coincide con el valor del archivo (${total.toLocaleString('es-CO')}).`);
        venta = { fila: i, fecha: fechaVenta, cantidad: cantVenta, unit: unit ?? null, total };
      }
    }
    (usoPorLlave.get(`${claveCli}|${claveProd}`) ?? usoPorLlave.set(`${claveCli}|${claveProd}`, []).get(`${claveCli}|${claveProd}`)).push({ i, fila, uso, venta, f });
    vista._claveCli = claveCli; vista._claveProd = claveProd; vista._f = f;
  });

  /* ------- Duplicidad de estado de uso en la misma finca+producto (SYS-FR-140) ------- */
  const filasElegidas = new Set();
  for (const [llave, lista] of usoPorLlave) {
    const distintos = [...new Set(lista.map((x) => x.uso).filter(Boolean))];
    if (distintos.length > 1) {
      const id = decId('duplicidadUso', llave);
      agregarDecision({ id, tipo: 'duplicidadUso', titulo: `Producto repetido con estados distintos: ${txt(lista[0].f.producto)} ${txt(lista[0].f.presentacion)} (${clientesDelArchivo.get(llave.split('|').slice(0, 2).join('|'))?.nombre ?? ''})`,
        descripcion: `El archivo trae ${lista.length} filas con estados distintos (${distintos.join(' / ')}). Mientras no decidas se conserva la fila «No codificado», que es el estado original.`,
        opciones: [...lista.map((x) => ({ valor: `fila:${x.fila}`, etiqueta: `Conservar solo la fila ${x.fila} («${x.uso ?? 'sin estado'}»)` })), { valor: 'ambas', etiqueta: 'Conservar las dos filas' }],
        defecto: 'defecto', filas: lista.map((x) => x.fila) });
      const d = opciones.decisiones?.[id] ?? 'defecto';
      if (d === 'ambas') lista.forEach((x) => filasElegidas.add(x.fila));
      else if (d.startsWith('fila:')) filasElegidas.add(Number(d.slice(5)));
      else { const nc = lista.find((x) => x.uso === 'No codificado') ?? lista[0]; filasElegidas.add(nc.fila); }
      lista.forEach((x) => { if (!filasElegidas.has(x.fila)) { const v = filasVista.find((y) => y.fila === x.fila); v.estado = 'Omitida'; v.detalle.push('Fila de estado de uso duplicado descartada.'); } });
    } else lista.forEach((x) => filasElegidas.add(x.fila));
  }

  /* ------- Clientes, productos, usos y grupos ------- */
  let clientesNuevos = 0;
  for (const [llave, c] of clientesDelArchivo) {
    const existente = estado.clientes.find((x) => !x.anonimizadoEn && normalizarNIT(x.nit) === c.nit && normalizarFinca(x.nombre) === normalizarFinca(c.nombre));
    const esIndep = !c.grupo || normalizarTexto(c.grupo) === 'independiente';
    const grupo = esIndep ? 'Independiente' : c.grupo;
    if (!esIndep && !grupos.has(grupo.toLowerCase())) { grupos.add(grupo.toLowerCase()); gruposNuevos.push(grupo); ops.push({ tipo: 'grupo', accion: 'nuevo', datos: { grupo } }); }
    const zonaMun = c.municipio ? estado.catalogos.zonaPorMunicipio[`${c.departamento}|${c.municipio}`] : null;
    const zona = zonaMun ?? (c.zonaArchivo || '');
    if (zonaMun && c.zonaArchivo && normalizarTexto(zonaMun) !== normalizarTexto(c.zonaArchivo)) {
      c.filas.forEach((fl) => filasVista.find((v) => v.fila === fl).avisos.push(`La zona del archivo («${c.zonaArchivo}») no corresponde al municipio ${c.municipio} (zona ${zonaMun}). Se usa ${zonaMun}; puedes editarla después.`));
    }
    if (zona && !zonas.has(zona.toLowerCase())) { zonas.add(zona.toLowerCase()); zonasNuevas.push(zona); ops.push({ tipo: 'zona', accion: 'nuevo', datos: { zona } }); }
    const datos = { nit: c.nit, dv: c.dv, nombre: c.nombre, departamento: c.departamento, municipio: c.municipio, zona, grupo, numeroExcel: Number(c.numero) || null };

    if (!existente) {
      clientesNuevos += 1;
      ops.push({ tipo: 'cliente', llave, accion: 'nuevo', datos, filas: c.filas });
    } else {
      // SYS-FR-114 y 130: mientras no se elija, se omite
      const diferencias = [['zona', 'Zona'], ['departamento', 'Departamento'], ['municipio', 'Municipio'], ['grupo', 'Grupo'], ['dv', 'DV']]
        .filter(([k]) => datos[k] && datos[k] !== existente[k] && !(k === 'dv' && !datos.dv))
        .map(([k, et]) => ({ campo: k, etiqueta: et, actual: existente[k] || '—', excel: datos[k] }));
      const id = decId('cliente', llave);
      agregarDecision({ id, tipo: 'clienteExistente', titulo: `Cliente que ya existe: ${existente.nombre}`,
        descripcion: diferencias.length ? `Datos distintos: ${diferencias.map((d) => `${d.etiqueta}: «${d.actual}» en la app → «${d.excel}» en el Excel`).join('; ')}.` : 'No hay diferencias en sus datos.',
        opciones: [{ valor: 'omitir', etiqueta: 'Omitir (conservar lo que tengo)' }, { valor: 'actualizar', etiqueta: 'Actualizar con los datos del Excel' }], defecto: 'omitir', filas: c.filas, aplicaATodos: true });
      ops.push({ tipo: 'cliente', llave, accion: 'existente', clienteId: existente.id, datos, diferencias, decision: id, filas: c.filas });
    }
  }
  const clienteIdDe = (llave) => estado.clientes.find((x) => !x.anonimizadoEn && llaveDe(x) === llave)?.id ?? `nuevo:${llave}`;
  const llaveDe = (x) => `${normalizarNIT(x.nit)}|${normalizarFinca(x.nombre)}`;

  let productosNuevos = 0;
  for (const [llave, p] of productosDelArchivo) {
    const ex = estado.productos.find((x) => `${normalizarFinca(x.nombre)}|${normalizarFinca(x.presentacion)}` === llave);
    if (!ex) { productosNuevos += 1; ops.push({ tipo: 'producto', llave, accion: 'nuevo', datos: { nombre: p.nombre, presentacion: p.presentacion, contenido: contenidoDe(p.presentacion), unidad: unidadInicial(p.nombre) } }); }
  }
  const productoIdDe = (llave) => estado.productos.find((x) => `${normalizarFinca(x.nombre)}|${normalizarFinca(x.presentacion)}` === llave)?.id ?? `nuevo:${llave}`;

  /* ------- Filas: uso, oportunidad, visita, compromiso, venta ------- */
  const cambiosUso = []; const reactivados = new Set();
  for (const [llave, lista] of usoPorLlave) {
    const [claveCli, claveProd] = [llave.split('|').slice(0, 2).join('|'), llave.split('|').slice(2).join('|')];
    const clienteId = clienteIdDe(claveCli); const productoId = productoIdDe(claveProd);
    const aplicables = lista.filter((x) => filasElegidas.has(x.fila));
    const usoFinal = (aplicables.find((x) => x.uso) ?? {}).uso ?? null;
    const hayVenta = aplicables.some((x) => x.venta);
    let usoAplicar = usoFinal;
    if (hayVenta && usoFinal !== 'En uso') {
      // SYS-FR-126: la venta se importa y el producto pasa a «En uso», avisándolo en la vista previa
      const cliente = clientesDelArchivo.get(claveCli);
      cambiosUso.push({ cliente: cliente?.nombre, producto: `${clientesDeProducto(productosDelArchivo, claveProd)}`, de: usoFinal ?? 'No codificado', a: 'En uso' });
      usoAplicar = 'En uso';
      aplicables.forEach((x) => filasVista[x.i].avisos.push(`El producto estaba «${usoFinal ?? 'No codificado'}» y pasa a «En uso» por la venta.`));
    }
    if (usoAplicar) ops.push({ tipo: 'uso', accion: 'nuevo', clienteId, productoId, uso: usoAplicar, claveCli, claveProd });

    for (const x of aplicables) {
      const v = filasVista[x.i]; const f = x.f;
      // Oportunidad en envases (SYS-FR-099)
      const opo = aNumero(f.oportunidad);
      if (opo && opo > 0) {
        const existe = estado.oportunidades.some((o) => o.clienteId === clienteId && o.productoId === productoId && o.estado === 'Abierta' && Number(o.cantidad) === opo);
        ops.push({ tipo: 'oportunidad', accion: existe ? 'omitir' : 'nuevo', clienteId, productoId, cantidad: opo, claveCli, claveProd });
      }
      // Venta: se agrupa por llave para detectar repetidas (SYS-FR-131)
      if (x.venta) {
        const fechaV = x.venta.fecha;
        const k = `${claveCli}|${claveProd}|${fechaV}`;
        (ventasPorLlave.get(k) ?? ventasPorLlave.set(k, []).get(k)).push({ ...x.venta, claveCli, claveProd, clienteId, productoId, filaVista: x.i });
      }
      // Visita (SYS-FR-089, 156, 115) y compromiso (SYS-FR-161)
      const fechaAct = aFecha(f.fechaActividad); const texto = txt(f.resultado);
      const semComp = esSemana(f.semanaCompromiso) ? Number(f.semanaCompromiso) : null;
      if (texto && !fechaAct) { textosSinFecha += 1; v.avisos.push('El texto de resultado no tiene fecha: se omite.'); }
      if (fechaAct && !fechasActividadRTC.has(fechaAct) && (texto || true)) {
        if (texto && pareceNombreDePersona(texto)) { v.avisos.push('El resultado parece contener un nombre de persona (SYS-SEC-021). Revísalo.'); avisosNombres.push(v.fila); }
        const kv = `${claveCli}|${fechaAct}`;
        const g = visitasPorLlave.get(kv) ?? visitasPorLlave.set(kv, { claveCli, clienteId, fecha: fechaAct, notas: [], filas: [] }).get(kv);
        if (texto && !g.notas.some((n) => normalizarTexto(n) === normalizarTexto(texto))) g.notas.push(texto);
        g.filas.push(v.fila);
      }
      if (semComp && anio) {
        const semAct = fechaAct ? numeroSemana(fechaAct) : null;
        const existe = estado.compromisos.some((k) => k.clienteId === clienteId && k.productoId === productoId && Number(k.semana) === semComp && Number(k.anio) === anio && k.tipo === 'Acción / otro');
        ops.push({ tipo: 'compromiso', accion: existe ? 'omitir' : 'nuevo', clienteId, productoId, claveCli, claveProd, semana: semComp, anio, semAct, descripcion: texto || 'Acción acordada en la visita', filas: [v.fila] });
      } else if (semComp && !anio) {
        v.estado = v.estado === 'Con error' ? v.estado : 'Por resolver'; v.detalle.push('Falta el año de la semana de compromiso: indícalo arriba.');
      }
    }
  }
  function clientesDeProducto(mapa, llave) { const p = mapa.get(llave); return p ? `${p.nombre} ${p.presentacion}` : ''; }

  // Visitas agrupadas por cliente y fecha: una sola, con las notas unidas (SYS-FR-089)
  for (const g of visitasPorLlave.values()) {
    const existe = !g.clienteId.startsWith('nuevo:') && estado.actividades.some((a) => a.clienteId === g.clienteId && a.tipo === 'Visita' && a.fecha === g.fecha && a.estado !== 'Cancelada');
    const nota = g.notas.join(' / ');
    if (existe) {
      const id = decId('visita', `${g.claveCli}|${g.fecha}`);
      agregarDecision({ id, tipo: 'visitaRepetida', titulo: `Posible visita repetida: ${clientesDelArchivo.get(g.claveCli)?.nombre} · ${g.fecha}`,
        descripcion: 'Ya existe una visita de ese cliente en esa fecha. Las visitas importadas no traen hora.', opciones: [{ valor: 'omitir', etiqueta: 'Omitir (es la misma visita)' }, { valor: 'importar', etiqueta: 'Importar (es una visita distinta)' }], defecto: 'omitir', filas: g.filas, aplicaATodos: true });
      ops.push({ tipo: 'visita', accion: 'condicional', decision: id, siValor: 'importar', ...g, notas: nota });
    } else ops.push({ tipo: 'visita', accion: 'nuevo', ...g, notas: nota });
  }

  // Ventas (SYS-FR-066, 116, 131, 145)
  for (const [k, lista] of ventasPorLlave) {
    const v0 = lista[0];
    const semana = numeroSemana(v0.fecha);
    const existentes = estado.ventas.filter((x) => x.clienteId === v0.clienteId && x.productoId === v0.productoId && x.fecha === v0.fecha);
    const precioArchivo = v0.unit;
    if (existentes.length) {
      const ex = existentes[0];
      const igual = Number(ex.cantidad) === v0.cantidad && (precioArchivo == null || Number(ex.precioUnitario) === precioArchivo);
      if (igual) { ops.push({ tipo: 'venta', accion: 'omitir', motivo: 'ya existe', clienteId: v0.clienteId }); filasVista[v0.filaVista].estado = filasVista[v0.filaVista].estado === 'Nueva' ? 'Omitida' : filasVista[v0.filaVista].estado; filasVista[v0.filaVista].detalle.push('La venta ya existe.'); continue; }
      const id = decId('venta', k);
      agregarDecision({ id, tipo: 'ventaConDiferencias', titulo: `Venta con diferencias: ${clientesDelArchivo.get(v0.claveCli)?.nombre} · ${v0.fecha}`,
        descripcion: `En la app: ${ex.cantidad} envases a ${ex.precioUnitario ?? 'sin precio'}. En el Excel: ${v0.cantidad} envases a ${precioArchivo ?? 'sin precio'}.`,
        opciones: [{ valor: 'omitir', etiqueta: 'Omitir (conservar la existente)' }, { valor: 'actualizar', etiqueta: 'Actualizar la existente con el Excel' }, { valor: 'importar', etiqueta: 'Importar como venta distinta' }], defecto: 'omitir', filas: [filasVista[v0.filaVista].fila], aplicaATodos: true });
      ops.push({ tipo: 'venta', accion: 'conDiferencias', decision: id, ventaExistenteId: ex.id, datos: { ...v0, semana }, });
      continue;
    }
    ops.push({ tipo: 'venta', accion: 'nuevo', datos: { ...v0, semana } });
    if (lista.length > 1) {
      const id = decId('ventaRepetida', k);
      agregarDecision({ id, tipo: 'ventaRepetida', titulo: `Posibles ventas repetidas: ${clientesDelArchivo.get(v0.claveCli)?.nombre} · ${v0.fecha}`,
        descripcion: `El archivo trae ${lista.length} filas nuevas con la misma llave (cliente, producto, semana y fecha). Mientras no decidas se guarda una sola.`,
        opciones: [{ valor: 'una', etiqueta: 'Es una sola venta (guardar una)' }, { valor: 'distintas', etiqueta: 'Son ventas distintas (guardar todas)' }], defecto: 'una', filas: lista.map((l) => filasVista[l.filaVista].fila) });
      lista.slice(1).forEach((l) => ops.push({ tipo: 'venta', accion: 'condicional', decision: id, siValor: 'distintas', datos: { ...l, semana } }));
    }
  }

  return construirResultado({ filasVista, ops, decisiones, gruposNuevos, zonasNuevas, actividadesRTC, textosSinFecha, avisosNombres, cambiosUso, anioDetectado, anio, preguntarAnio, clientesNuevos, productosNuevos, avisosGenerales, estado });
}

const esSemana = (v) => { const n = aNumero(v); return n !== null && Number.isInteger(n) && n >= 1 && n <= 53; };

function construirResultado(d) {
  const { filasVista } = d;
  // El estado de cada fila se completa con lo que se hará con sus operaciones
  const porFila = new Map();
  d.ops.forEach((o) => (o.filas ?? []).forEach((f) => (porFila.get(f) ?? porFila.set(f, []).get(f)).push(o)));
  filasVista.forEach((v) => {
    if (v.estado !== 'Nueva') return;
    const mias = porFila.get(v.fila) ?? [];
    if (mias.some((o) => o.accion === 'existente')) v.estado = 'Omitida';
    if (v.detalle.length === 0 && v.estado === 'Omitida') v.detalle.push('El cliente ya existe: se omite mientras no elijas actualizarlo.');
    delete v._claveCli; delete v._claveProd; delete v._f;
  });
  filasVista.forEach((v) => { delete v._claveCli; delete v._claveProd; delete v._f; });
  // SYS-FR-012: un cliente inactivo que recibe una venta pasa a activo; el cambio se muestra en la vista previa
  const reactivados = [...new Set(d.ops.filter((o) => o.tipo === 'venta' && o.accion === 'nuevo')
    .map((o) => d.estado.clientes.find((c) => c.id === o.datos.clienteId))
    .filter((c) => c && c.estado === 'Inactivo').map((c) => c.nombre))];
  return { ok: true, ...d, reactivados, filas: filasVista };
}

/* ------------------------------ resumen de la vista previa (SYS-FR-065) ------------------------------ */

export function resumirImportacion(analisis, decisiones = {}) {
  const r = { nuevos: 0, actualizados: 0, omitidos: 0, porResolver: 0, conError: 0 };
  const sinElegir = (id) => decisiones[id] == null;
  for (const o of analisis.ops) {
    if (!['cliente', 'venta', 'visita', 'compromiso', 'oportunidad', 'producto', 'actividadRTC'].includes(o.tipo)) continue;
    if (o.decision && sinElegir(o.decision)) { r.porResolver += 1; continue; }
    const d = o.decision ? decisiones[o.decision] : null;
    if (o.accion === 'nuevo') r.nuevos += 1;
    else if (o.accion === 'omitir') r.omitidos += 1;
    else if (o.accion === 'existente') (d === 'actualizar' ? (r.actualizados += 1) : (r.omitidos += 1));
    else if (o.accion === 'condicional') (d === o.siValor ? (r.nuevos += 1) : (r.omitidos += 1));
    else if (o.accion === 'conDiferencias') (d === 'actualizar' ? (r.actualizados += 1) : d === 'importar' ? (r.nuevos += 1) : (r.omitidos += 1));
  }
  // Decisiones de otro tipo (finca vacía, municipio, duplicidad de uso) también cuentan como por resolver
  r.porResolver += analisis.decisiones.filter((x) => ['fincaVacia', 'municipio', 'duplicidadUso'].includes(x.tipo) && sinElegir(x.id)).length;
  r.conError = analisis.filas.filter((f) => f.estado === 'Con error').length;
  return r;
}

/* ------------------------------ aplicar ------------------------------ */

export function aplicarImportacion(estado, analisis, decisiones, ctx) {
  const e = { ...estado, catalogos: { ...estado.catalogos }, clientes: [...estado.clientes], productos: [...estado.productos], estadosUso: { ...estado.estadosUso },
    actividades: [...estado.actividades], oportunidades: [...estado.oportunidades], compromisos: [...estado.compromisos], ventas: [...estado.ventas] };
  const idsNuevosCli = new Map(); const idsNuevosProd = new Map();
  const elegido = (o) => (o.decision ? decisiones[o.decision] ?? analisis.decisiones.find((x) => x.id === o.decision)?.defecto : null);
  const nuevoUso = () => Object.fromEntries(e.productos.map((p) => [p.id, 'No codificado']));
  const resolverCli = (id) => (id.startsWith('nuevo:') ? idsNuevosCli.get(id.slice(6)) : id);
  const resolverProd = (id) => (id.startsWith('nuevo:') ? idsNuevosProd.get(id.slice(6)) : id);
  const cont = { clientes: 0, ventas: 0, visitas: 0, compromisos: 0, oportunidades: 0, productos: 0 };

  // 1) catálogo: grupos, zonas, productos
  for (const o of analisis.ops) {
    if (o.tipo === 'grupo') e.catalogos.grupos = [...e.catalogos.grupos, o.datos.grupo];
    if (o.tipo === 'zona') e.catalogos.zonas = [...e.catalogos.zonas, o.datos.zona];
    if (o.tipo === 'producto') {
      const id = ctx.nuevoId();
      idsNuevosProd.set(o.llave, id);
      e.productos.push({ id, referencia: `IMP-${String(e.productos.length + 1).padStart(3, '0')}`, ...o.datos, precio: null, actualizadoEn: ctx.ahora, version: 1 });
      cont.productos += 1;
    }
  }
  // Todo cliente tiene todas las presentaciones (SYS-FR-097)
  e.productos.forEach((p) => { for (const c of Object.keys(e.estadosUso)) e.estadosUso[c] = { ...e.estadosUso[c], [p.id]: e.estadosUso[c][p.id] ?? 'No codificado' }; });

  // 2) clientes
  for (const o of analisis.ops.filter((x) => x.tipo === 'cliente')) {
    if (o.accion === 'nuevo') {
      const id = ctx.nuevoId(); idsNuevosCli.set(o.llave, id);
      const d = o.datos;
      e.clientes.unshift({
        id, nombre: d.nombre, nit: d.nit, dv: d.dv || '', tipoPersona: 'Empresa', contactoGenerico: '', nombreContacto: '', telefonoContacto: '', grupo: d.grupo, target: 'Mediano',
        numeroExcel: d.numeroExcel, departamento: d.departamento, municipio: d.municipio, zona: d.zona, unidadNegocio: '', tipoCliente: 'B2B',
        estado: 'Activo',                          // SYS-FR-012: los importados entran «activos» (y sin controles, SYS-FR-056)
        cultivos: [], frecuenciaAjustada: null, patronCompra: 'Regular', latitud: null, longitud: null, fechaCapturaUbicacion: null,
        fechaRegistro: ctx.hoy, actualizadoEn: ctx.ahora, version: 1, anonimizadoEn: null, posibleDuplicadoDe: null,
      });
      e.estadosUso[id] = nuevoUso();
      cont.clientes += 1;
    } else if (elegido(o) === 'actualizar') {
      const cambios = Object.fromEntries(o.diferencias.map((d) => [d.campo, d.excel]));
      e.clientes = e.clientes.map((c) => (c.id === o.clienteId ? { ...c, ...cambios, actualizadoEn: ctx.ahora, version: (c.version ?? 1) + 1 } : c));
    }
  }

  // 3) estados de uso
  for (const o of analisis.ops.filter((x) => x.tipo === 'uso')) {
    const c = resolverCli(o.clienteId); const p = resolverProd(o.productoId);
    if (c && p) e.estadosUso[c] = { ...(e.estadosUso[c] ?? nuevoUso()), [p]: o.uso };
  }
  // 4) oportunidades
  for (const o of analisis.ops.filter((x) => x.tipo === 'oportunidad' && x.accion === 'nuevo')) {
    const c = resolverCli(o.clienteId); const p = resolverProd(o.productoId);
    if (!c || !p) continue;
    e.oportunidades.unshift({ id: ctx.nuevoId(), clienteId: c, productoId: p, estado: 'Abierta', cantidad: o.cantidad, actividadId: null, fecha: ctx.hoy, actualizadoEn: ctx.ahora, version: 1 });
    cont.oportunidades += 1;
  }
  // 5) visitas (SYS-FR-156: pasadas → realizadas sin resultado; hoy o futuras → programadas)
  for (const o of analisis.ops.filter((x) => x.tipo === 'visita')) {
    if (o.accion === 'condicional' && elegido(o) !== o.siValor) continue;
    const c = resolverCli(o.clienteId); if (!c) continue;
    const pasada = o.fecha < ctx.hoy;
    e.actividades.push({ id: ctx.nuevoId(), tipo: 'Visita', clienteId: c, prospectoId: null, estado: pasada ? 'Realizada' : 'Programada', resultado: null, origenId: null, fecha: o.fecha, hora: '',
      semana: numeroSemana(o.fecha), anio: anioSemanaIso(o.fecha), objetivo: 'Visita importada del Excel', notas: o.notas, fechaRealizacion: pasada ? o.fecha : null, conConflicto: false, modificadoEn: null,
      compromisoId: null, actualizadoEn: ctx.ahora, version: 1 });
    cont.visitas += 1;
  }
  // 6) actividades del RTC (SYS-FR-090)
  for (const o of analisis.ops.filter((x) => x.tipo === 'actividadRTC' && x.accion === 'nuevo')) {
    e.actividades.push({ id: ctx.nuevoId(), tipo: o.datos.tipo, clienteId: null, prospectoId: null, estado: 'Programada', resultado: null, origenId: null, fecha: o.datos.fecha, hora: '',
      semana: numeroSemana(o.datos.fecha), anio: anioSemanaIso(o.datos.fecha), objetivo: o.datos.descripcion, notas: '', fechaRealizacion: null, conConflicto: false, modificadoEn: null, compromisoId: null, actualizadoEn: ctx.ahora, version: 1 });
  }
  // 7) compromisos (SYS-FR-161)
  for (const o of analisis.ops.filter((x) => x.tipo === 'compromiso' && x.accion === 'nuevo')) {
    const c = resolverCli(o.clienteId); const p = resolverProd(o.productoId); if (!c) continue;
    e.compromisos.unshift({ id: ctx.nuevoId(), clienteId: c, productoId: p ?? null, tipo: 'Acción / otro', estado: 'Pendiente', seguimientoId: null, descripcion: o.descripcion, observaciones: '',
      fecha: null, semana: o.semana, anio: o.anio, actualizadoEn: ctx.ahora, version: 1 });
    cont.compromisos += 1;
  }
  // 8) ventas (SYS-FR-070: se conservan el valor unitario y total del Excel)
  const reactivados = [];
  for (const o of analisis.ops.filter((x) => x.tipo === 'venta')) {
    const d = elegido(o);
    if (o.accion === 'omitir') continue;
    if (o.accion === 'condicional' && d !== o.siValor) continue;
    if (o.accion === 'conDiferencias' && d === 'omitir') continue;
    const c = resolverCli(o.datos.clienteId); const p = resolverProd(o.datos.productoId); if (!c || !p) continue;
    const prod = e.productos.find((x) => x.id === p);
    const precio = o.datos.unit ?? null;
    const valor = calcularValor(o.datos.cantidad, precio);
    if (o.accion === 'conDiferencias' && d === 'actualizar') {
      e.ventas = e.ventas.map((v) => (v.id === o.ventaExistenteId ? { ...v, cantidad: o.datos.cantidad, precioUnitario: precio ?? v.precioUnitario, valorTotal: calcularValor(o.datos.cantidad, precio ?? v.precioUnitario), actualizadoEn: ctx.ahora, version: (v.version ?? 1) + 1 } : v));
      continue;
    }
    e.ventas.unshift({ id: ctx.nuevoId(), clienteId: c, productoId: p, presentacion: prod.presentacion, unidad: prod.unidad, contenido: prod.contenido, semana: o.datos.semana, fecha: o.datos.fecha,
      cantidad: o.datos.cantidad, precioUnitario: precio, valorTotal: valor, oportunidadId: null, cerradaEn: o.datos.fecha, anuladaEn: null, actualizadoEn: ctx.ahora, version: 1 });
    cont.ventas += 1;
    const cli = e.clientes.find((x) => x.id === c);
    if (cli && cli.estado === 'Inactivo') { e.clientes = e.clientes.map((x) => (x.id === c ? { ...x, estado: 'Activo' } : x)); reactivados.push(cli.nombre); }
  }
  return { estado: e, conteos: cont, reactivados };
}

export { lunesDeSemanaIso };
