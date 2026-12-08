// Datos de ejemplo basados en el DML de la base de datos (datos ficticios).
// Las fechas se desplazan para que el «16 de noviembre de 2026» del DML sea HOY: así el demo
// siempre tiene visitas para mañana, controles por vencer, etc.
// Los dígitos de verificación se calculan con el algoritmo de la DIAN (los del DML no son válidos).

import { agregarDias, diasEntre, numeroSemana, agregarMeses, primerDiaDelMes, anioSemanaIso } from '../utils/fechas.js';
import { calcularDV, normalizarNIT, normalizarFinca } from '../utils/texto.js';
import { TIPOS_DOCUMENTO_INICIALES, ESTADOS_USO } from '../data/catalogos.js';
import { recalcularDerivados } from '../dominio/seguimiento.js';

const REF = '2026-11-16';
const uid = (pref, suf, n) => `${pref}-0000-4000-${suf}-${String(n).padStart(12, '0')}`;
const C = (n) => uid('c1000000', 'a000', n);
const P = (n) => uid('e1000000', 'b000', n);
const PR = (n) => uid('f1000000', 'd000', n);
const A = (n) => uid('a1000000', 'e000', n);
const O = (n) => uid('01000000', '9000', n);
const K = (n) => uid('b1000000', 'f000', n);
const V = (n) => uid('a2000000', '8000', n);
const D = (n) => uid('d1000000', 'c000', n);

export const ZONAS_INICIALES = ['Sabana de Bogotá', 'Antioquia', 'Norte del Valle', 'Eje Cafetero', 'Llanos Orientales'];

export function crearEstadoVacio() {
  return {
    version: 2,
    perfil: { tolerancia: 20 },
    catalogos: {
      zonas: [], unidadesNegocio: [], grupos: ['Independiente'], tiposCultivo: [],
      tiposDocumento: TIPOS_DOCUMENTO_INICIALES.map((nombre, i) => ({ id: `td${i + 1}`, nombre })),
      zonaPorMunicipio: {},
    },
    clientes: [], prospectos: [], productos: [], estadosUso: {}, documentos: [], actividades: [],
    oportunidades: [], compromisos: [], ventas: [], comprasProyectadas: [], conflictos: [],
    importaciones: [], derivados: {}, recordatoriosLeidos: [], ultimaSincronizacion: null,
  };
}

export function crearEstadoSemilla(hoy) {
  const d = (iso) => agregarDias(hoy, diasEntre(REF, iso));      // desplaza una fecha del DML
  const ahora = `${hoy} 08:00`;
  const anio = Number(hoy.slice(0, 4));
  const e = crearEstadoVacio();

  e.catalogos.zonas = [...ZONAS_INICIALES];
  e.catalogos.unidadesNegocio = ['Floricultura', 'Hortofrutícola', 'Ganadería', 'Café', 'Cultivos extensivos'];
  e.catalogos.grupos = ['Independiente', 'Agroinversiones Hortícolas', 'Grupo Tequendama'];
  e.catalogos.tiposCultivo = ['Rosa', 'Clavel', 'Papa', 'Fresa', 'Tomate', 'Aguacate Hass', 'Café', 'Pastos', 'Maíz', 'Arroz', 'Plátano'];
  const z = (dep, mun, zona) => { e.catalogos.zonaPorMunicipio[`${dep}|${mun}`] = zona; };
  [['Funza'], ['Mosquera'], ['Facatativá'], ['Madrid'], ['Zipaquirá']].forEach(([m]) => z('Cundinamarca', m, 'Sabana de Bogotá'));
  ['Rionegro', 'Marinilla', 'Santa Rosa de Osos', 'La Unión'].forEach((m) => z('Antioquia', m, 'Antioquia'));
  ['Cartago', 'Roldanillo', 'La Unión'].forEach((m) => z('Valle del Cauca', m, 'Norte del Valle'));
  z('Caldas', 'Manizales', 'Eje Cafetero'); z('Caldas', 'Chinchiná', 'Eje Cafetero');
  z('Risaralda', 'Pereira', 'Eje Cafetero'); z('Quindío', 'Armenia', 'Eje Cafetero');
  z('Meta', 'Villavicencio', 'Llanos Orientales'); z('Meta', 'Acacías', 'Llanos Orientales'); z('Casanare', 'Yopal', 'Llanos Orientales');

  // ---------- Clientes ----------
  const dep = { Funza: 'Cundinamarca', Madrid: 'Cundinamarca', Facatativá: 'Cundinamarca', Zipaquirá: 'Cundinamarca', Rionegro: 'Antioquia', Marinilla: 'Antioquia', 'Santa Rosa de Osos': 'Antioquia', Roldanillo: 'Valle del Cauca', Chinchiná: 'Caldas', Pereira: 'Risaralda', Acacías: 'Meta', Villavicencio: 'Meta', Armenia: 'Quindío' };
  const cli = (n, nombre, nit, grupo, target, unidad, mun, tipo, estado, cultivos, lat, lon, reg, extra = {}) => ({
    id: C(n), nombre, nit, dv: calcularDV(nit), tipoPersona: 'Empresa', contactoGenerico: '', nombreContacto: '', telefonoContacto: '',
    grupo, target, numeroExcel: n, departamento: dep[mun], municipio: mun, zona: e.catalogos.zonaPorMunicipio[`${dep[mun]}|${mun}`],
    unidadNegocio: unidad, tipoCliente: tipo, estado, cultivos, frecuenciaAjustada: null, patronCompra: 'Regular',
    latitud: lat, longitud: lon, fechaCapturaUbicacion: lat == null ? null : d(reg), fechaRegistro: d(reg), actualizadoEn: ahora, version: 1,
    anonimizadoEn: null, posibleDuplicadoDe: null, ...extra,
  });
  e.clientes = [
    cli(1, 'Flores La Sabana S.A.S.', '900123456', 'Independiente', 'Mediano', 'Floricultura', 'Funza', 'B2B', 'Activo', ['Rosa'], 4.716, -74.2113, '2025-03-10', { contactoGenerico: 'ventas@floreslasabana.test' }),
    cli(2, 'Floricultivos del Tequendama Ltda.', '900234567', 'Independiente', 'Mediano', 'Floricultura', 'Madrid', 'B2B', 'Activo', ['Rosa', 'Clavel'], 4.734, -74.264, '2025-03-18'),
    cli(3, 'Agroinversiones Hortícolas - Finca La Esperanza', '901456789', 'Agroinversiones Hortícolas', 'Mediano', 'Hortofrutícola', 'Facatativá', 'B2B', 'Activo', ['Tomate', 'Fresa'], 4.814, -74.354, '2025-05-06'),
    cli(4, 'Agroinversiones Hortícolas - Finca San José', '901456789', 'Agroinversiones Hortícolas', 'Mediano', 'Hortofrutícola', 'Zipaquirá', 'B2B', 'Activo', ['Papa'], 5.022, -74.005, '2025-05-06'),
    cli(5, 'Agropecuaria Rionegro Ltda.', '890345678', 'Independiente', 'Grande', 'Hortofrutícola', 'Rionegro', 'B2B', 'Activo', ['Papa', 'Fresa'], 6.155, -75.374, '2025-04-02'),
    cli(6, 'Almacén Agrícola El Campesino', '800567890', 'Independiente', 'Pequeño', 'Hortofrutícola', 'Marinilla', 'B2C', 'Activo', ['Papa', 'Maíz'], 6.179, -75.335, '2025-06-12', { patronCompra: 'Por meses' }),
    cli(7, 'Hacienda Santa Clara', '811678901', 'Independiente', 'Grande', 'Ganadería', 'Santa Rosa de Osos', 'B2B', 'Activo', ['Pastos'], 6.55, -75.46, '2025-07-21'),
    cli(8, 'Aguacates El Edén S.A.S.', '901789012', 'Independiente', 'Mediano', 'Hortofrutícola', 'Roldanillo', 'B2B', 'Activo', ['Aguacate Hass'], 4.438, -76.15, '2026-08-16'),
    cli(9, 'Cafetera La Montaña S.A.S.', '900890123', 'Independiente', 'Grande', 'Café', 'Chinchiná', 'B2B', 'Activo', ['Café'], 4.985, -75.61, '2025-02-25'),
    cli(10, 'Distribuidora Agro Eje Cafetero', '830901234', 'Independiente', 'Pequeño', 'Café', 'Pereira', 'B2C', 'Inactivo', ['Café', 'Plátano'], 4.813, -75.696, '2025-02-28'),
    cli(11, 'Arrocera Llanos del Meta S.A.', '900012345', 'Independiente', 'Mediano', 'Cultivos extensivos', 'Acacías', 'B2B', 'Nuevo', ['Arroz', 'Maíz'], 3.989, -73.759, '2026-09-20'),
    cli(12, 'Agroinsumos Villavicencio', '901123450', 'Independiente', 'Pequeño', 'Cultivos extensivos', 'Villavicencio', 'B2C', 'Activo', ['Arroz', 'Plátano'], null, null, '2026-11-02'),
  ];
  e.clientes.forEach((c) => { c.nitNorm = undefined; delete c.nitNorm; });

  // ---------- Productos (cada fila es una PRESENTACIÓN) ----------
  const prod = (n, ref, nombre, pres, cont, unidad, precio, f) => ({
    id: P(n), referencia: ref, nombre, presentacion: pres, contenido: cont, unidad, precio, actualizadoEn: d(f) + ' 08:30', version: 1,
  });
  e.productos = [
    prod(1, 'FER-NPK-15', 'Fertilizante NPK 15-15-15', 'Bulto 50 kg', 50, 'Kilogramo', 128000, '2026-10-01'),
    prod(2, 'FER-URE-46', 'Urea 46%', 'Bulto 50 kg', 50, 'Kilogramo', 135000, '2026-10-01'),
    prod(3, 'FER-KCL-50', 'Cloruro de potasio', 'Bulto 50 kg', 50, 'Kilogramo', 142000, '2026-10-01'),
    prod(4, 'FUN-MAN-80', 'Fungicida Mancozeb 80%', 'Bolsa 1 kg', 1, 'Kilogramo', 48500, '2026-10-01'),
    prod(5, 'INS-CLO-48', 'Insecticida Clorpirifos 48%', 'Botella 1 L', 1, 'Litro', 62000, '2026-10-01'),
    prod(6, 'HER-GLI-48', 'Herbicida Glifosato 48%', 'Garrafa 20 L', 20, 'Litro', 310000, '2026-10-01'),
    prod(7, 'BIO-TRI-500', 'Bioinsumo Trichoderma', 'Bolsa 500 g', 0.5, 'Kilogramo', null, '2026-10-15'),
    prod(8, 'FOL-CAB-1L', 'Fertilizante foliar calcio-boro', 'Botella 1 L', 1, 'Litro', null, '2026-10-15'),
    prod(9, 'ENR-RAI-25', 'Enraizador orgánico', 'Bolsa 25 kg', 25, 'Kilogramo', 98000, '2026-10-01'),
    prod(10, 'SUP-MIN-25', 'Suplemento mineral ganadero', 'Bulto 25 kg', 25, 'Kilogramo', 118000, '2026-10-01'),
  ];

  // ---------- Estado de uso: todo «No codificado» (SYS-FR-097) y luego lo que dice el DML ----------
  for (const c of e.clientes) e.estadosUso[c.id] = Object.fromEntries(e.productos.map((p) => [p.id, ESTADOS_USO[0]]));
  [[1, 8, 'Sin uso'], [1, 1, 'En uso'], [1, 9, 'En uso'], [2, 8, 'Sin uso'], [2, 4, 'En uso'], [3, 7, 'En uso'], [3, 5, 'En uso'],
    [4, 2, 'En uso'], [5, 1, 'En uso'], [5, 2, 'En uso'], [6, 6, 'En uso'], [7, 10, 'Sin uso'], [8, 3, 'En uso'], [9, 3, 'En uso'],
    [9, 1, 'En uso'], [10, 4, 'Sin uso'], [12, 2, 'En uso']].forEach(([c, p, s]) => { e.estadosUso[C(c)][P(p)] = s; });

  // ---------- Documentos ----------
  const tdId = (nombre) => e.catalogos.tiposDocumento.find((t) => t.nombre === nombre).id;
  const doc = (n, c, tipo, formato, tamano, f, nombreN) => ({
    id: D(n), clienteId: C(c), tipoDocumentoId: tdId(tipo), nombre: `Documento ${nombreN}`, nota: tipo, formato, tamano, fechaCarga: d(f), archivoId: null,
  });
  e.documentos = [
    doc(1, 1, 'RUT', 'PDF', 215430, '2025-03-12', 1), doc(2, 1, 'Cámara de Comercio', 'PDF', 480112, '2025-03-12', 2),
    doc(3, 2, 'RUT', 'JPG', 842900, '2025-03-20', 1), doc(4, 5, 'RUT', 'PDF', 198250, '2025-04-04', 1),
    doc(5, 5, 'Cédula del representante legal', 'PNG', 612300, '2025-04-04', 2), doc(6, 5, 'Certificación bancaria', 'PDF', 150780, '2025-04-05', 3),
    doc(7, 9, 'Cámara de Comercio', 'PDF', 530640, '2025-03-01', 1), doc(8, 12, 'RUT', 'PDF', 187640, '2026-11-02', 1),
  ];

  // ---------- Prospectos ----------
  const pro = (n, nombre, nit, tel, correo, dpto, mun, lat, lon, modelo, sector, reg, extra = {}) => ({
    id: PR(n), nombre, nit, dv: nit ? calcularDV(nit) : '', telefono: tel, correo, direccion: '', departamento: dpto, municipio: mun,
    latitud: lat, longitud: lon, modeloNegocio: modelo, sector, contactos: [], seguimientos: [], clienteId: null, fechaConversion: null,
    fechaRegistro: d(reg), actualizadoEn: ahora, version: 1, anonimizadoEn: null, ...extra,
  });
  e.prospectos = [
    pro(1, 'Floramérica del Norte S.A.S.', '901234560', '3105550101', 'compras@floramericanorte.test', 'Cundinamarca', 'Madrid', 4.742, -74.258, 'Productor directo', 'Floricultura', '2026-10-05'),
    pro(2, 'Hortalizas Santa Elena', '900345601', '3115550102', 'gerencia@hortalizassantaelena.test', 'Antioquia', 'Rionegro', 6.14, -75.39, 'Productor directo', 'Horticultura', '2026-10-12'),
    pro(3, 'Agroinsumos Villavicencio', '901123450', '3125550103', 'ventas@agroinsumosvillavicencio.test', 'Meta', 'Villavicencio', null, null, 'Almacén agrícola', 'Agroindustria', '2026-10-20', { clienteId: C(12), fechaConversion: d('2026-11-02') }),
    pro(4, 'Cafés Especiales del Quindío', '', '3135550104', '', 'Quindío', 'Armenia', null, null, 'Productor directo', 'Caficultura', '2026-11-09'),
  ];
  const cont = (p, n, nombre, cargo, tel) => e.prospectos[p - 1].contactos.push({ id: `pc${p}${n}`, nombre, cargo, telefono: tel, correo: '' });
  cont(1, 1, 'Andrés Felipe Gómez', 'Jefe de compras', '3105550111'); cont(1, 2, 'Marcela Rincón', 'Ingeniera agrónoma', '3105550112');
  cont(2, 1, 'Jorge Iván Castaño', 'Propietario', '3115550121'); cont(3, 1, 'Patricia Hernández', 'Gerente', '3125550131'); cont(4, 1, 'Camilo Ospina', 'Administrador', '3135550141');
  const seg = (p, n, f, notas) => e.prospectos[p - 1].seguimientos.push({ id: `ps${p}${n}`, fecha: d(f), notas });
  seg(1, 1, '2026-10-05', 'Primer contacto en feria agrícola. Interesados en fertilizantes para rosa.'); seg(1, 2, '2026-10-26', 'Llamada: piden cotización de NPK 15-15-15 para diciembre.');
  seg(2, 1, '2026-10-12', 'Visita inicial. Cultivan papa y fresa en 8 hectáreas.'); seg(3, 1, '2026-10-20', 'Visita al almacén. Distribuyen urea y NPK en Meta y Casanare.');
  seg(3, 2, '2026-11-02', 'Documentos recibidos. Se convierte en cliente.'); seg(4, 1, '2026-11-09', 'Contacto por referido. Pendiente agendar visita.');

  // ---------- Actividades (visitas, seguimientos, controles, congreso y vacaciones) ----------
  const act = (n, tipo, c, estado, resultado, origen, f, objetivo, notas, extra = {}) => {
    const fecha = d(f);
    return { id: A(n), tipo, clienteId: c ? C(c) : null, prospectoId: null, estado, resultado, origenId: origen ? A(origen) : null,
      fecha, hora: '', semana: numeroSemana(fecha), anio: anioSemanaIso(fecha), objetivo, notas: notas ?? '',
      fechaRealizacion: estado === 'Realizada' ? fecha : null, conConflicto: false, modificadoEn: null, compromisoId: null,
      actualizadoEn: ahora, version: 1, ...extra };
  };
  e.actividades = [
    act(1, 'Visita', 1, 'Realizada', 'Pidió muestra', null, '2026-10-20', 'Presentar fertilizante foliar calcio-boro', 'Piden muestra de 1 L para probar en bloque 4.', { hora: '09:00' }),
    act(2, 'Seguimiento', 1, 'Realizada', 'Mostró interés', 1, '2026-11-03', 'Evaluar resultado de la muestra de foliar', 'Buen resultado en bloque 4; quieren cotizar 40 botellas.'),
    act(3, 'Visita', 1, 'Programada', null, 2, '2026-11-18', 'Entregar muestra y cerrar pedido de foliar', '', { hora: '10:00' }),
    act(4, 'Visita', 3, 'Realizada', 'Necesita otra visita', null, '2026-10-27', 'Presentar Trichoderma para tomate', 'El agrónomo no estaba; necesita otra visita con el gerente.'),
    act(5, 'Visita', 3, 'Programada', null, 4, '2026-11-17', 'Reunión con el gerente sobre Trichoderma', '', { hora: '08:30' }),
    act(6, 'Visita', 5, 'Realizada', 'Evaluando el producto', null, '2026-11-05', 'Revisar plan de fertilización de papa', 'Evaluando propuesta de NPK por volumen.', { hora: '15:30' }),
    act(7, 'Seguimiento', 5, 'Programada', null, 6, '2026-11-19', 'Llevar propuesta de precio por volumen', ''),
    act(8, 'Visita', 7, 'Realizada', 'Sin intención de compra por ahora', null, '2026-10-14', 'Ofrecer suplemento mineral', 'Tienen contrato con otro proveedor hasta 2027.'),
    act(9, 'Visita', 9, 'Realizada', 'Mostró interés', null, '2026-11-10', 'Planear compra de potasio para cosecha', 'Interés en 150 bultos de KCl; coordinar entrega.'),
    act(10, 'Seguimiento', 9, 'Programada', null, 9, '2026-11-24', 'Confirmar entrega de potasio', ''),
    act(11, 'Control 3 meses', 8, 'Programada', null, null, '2026-11-16', 'Control a 3 meses del registro', ''),
    act(12, 'Control 6 meses', 8, 'Programada', null, null, '2027-02-16', 'Control a 6 meses del registro', ''),
    act(13, 'Control 3 meses', 12, 'Programada', null, null, '2027-02-02', 'Control a 3 meses del registro', ''),
    act(14, 'Control 6 meses', 12, 'Programada', null, null, '2027-05-02', 'Control a 6 meses del registro', ''),
    act(15, 'Visita', 6, 'Cancelada', null, null, '2026-11-11', 'Visita de rutina', 'Cancelada por lluvias en la vía.'),
    act(16, 'Visita', 2, 'Realizada', 'Pidió muestra', null, '2026-11-12', 'Presentar foliar calcio-boro para rosa', 'Piden muestra para probar en dos camas.'),
    act(17, 'Visita', 12, 'Realizada', 'Mostró interés', null, '2026-11-02', 'Cierre de apertura como cliente', 'Interés en urea para distribución.'),
    act(18, 'Seguimiento', 10, 'Sin registrar', null, null, '2026-11-09', 'Seguimiento a conciliación de pago pendiente', ''),
    act(19, 'Visita', 4, 'Programada', null, null, '2026-11-20', 'Retomar contacto (sin visita en más de 30 días)', ''),
    act(22, 'Visita', 2, 'Realizada', null, null, '2026-10-28', 'Visita importada del Excel', 'Quedaron de definir el pedido de diciembre.'),
    act(30, 'Congreso', null, 'Programada', null, null, '2026-11-26', 'Congreso Nacional de Floricultores', ''),
    act(31, 'Vacaciones', null, 'Programada', null, null, '2026-12-22', 'Vacaciones de fin de año', ''),
  ];
  e.actividades.push({ ...act(32, 'Visita', null, 'Programada', null, null, '2026-11-18', 'Primera visita a Floramérica del Norte', ''), prospectoId: PR(1), hora: '14:00' });
  e.actividades.forEach((a) => { if (a.tipo === 'Congreso' || a.tipo === 'Vacaciones') a.semana = numeroSemana(a.fecha); });

  // ---------- Oportunidades ----------
  const opo = (n, c, p, estado, cant, a, f) => ({ id: O(n), clienteId: C(c), productoId: P(p), estado, cantidad: cant, actividadId: a ? A(a) : null, fecha: d(f), actualizadoEn: ahora, version: 1 });
  e.oportunidades = [
    opo(1, 1, 8, 'Abierta', 40, 2, '2026-11-03'), opo(2, 5, 1, 'Abierta', 200, 6, '2026-11-05'), opo(3, 9, 3, 'Convertida en venta', 150, 9, '2026-11-10'),
    opo(4, 7, 10, 'Sin intención de compra por ahora', 80, 8, '2026-10-14'), opo(5, 3, 7, 'Convertida en venta', 20, 4, '2026-10-27'),
    opo(6, 12, 2, 'Convertida en venta', 100, 17, '2026-11-02'), opo(7, 2, 8, 'Abierta', 25, 16, '2026-11-12'), opo(8, 10, 4, 'En pausa', 30, null, '2026-11-02'),
  ];

  // ---------- Compromisos (los de «sin producto» no llevan producto, SYS-FR-038) ----------
  const com = (n, c, p, tipo, estado, seg, desc, obs, f, extra = {}) => ({ id: K(n), clienteId: C(c), productoId: p ? P(p) : null, tipo, estado,
    seguimientoId: seg ? A(seg) : null, descripcion: desc, observaciones: obs, fecha: f ? d(f) : null, semana: null, anio: null, actualizadoEn: ahora, version: 1, ...extra });
  const dSemana = agregarDias(hoy, 10);
  e.compromisos = [
    com(1, 1, 8, 'Muestra', 'Pendiente', 3, 'Entregar muestra de 1 L de foliar calcio-boro', 'Coordinar con el agrónomo del bloque 4', '2026-11-18'),
    com(2, 3, 7, 'Muestra', 'Cumplido', 5, 'Entregar muestra de Trichoderma', 'Entregada al agrónomo en la finca', '2026-10-30'),
    com(3, 9, null, 'Condiciones de entrega', 'Pendiente', 10, 'Entregar 150 bultos de KCl en bodega de la finca', 'Camión con rampa; entrega en la mañana', '2026-11-24'),
    com(4, 5, 1, 'Promoción comercial', 'Pendiente', 7, 'Descuento del 5% por compras sobre 150 bultos de NPK', '', '2026-11-19'),
    com(5, 10, null, 'Conciliación de pago', 'Incumplido', 18, 'Conciliar saldo pendiente de la factura de julio', 'El cliente no respondió en la fecha acordada', '2026-10-30'),
    com(6, 2, null, 'Apoyo en marketing', 'Cumplido', null, 'Entregar material POP para el punto de venta', 'Afiches y pendones entregados', '2026-10-13'),
    com(7, 2, 8, 'Muestra', 'Pendiente', null, 'Entregar muestra de foliar calcio-boro para dos camas de rosa', '', '2026-11-17'),
    com(8, 7, 10, 'Acción / otro', 'Pendiente', null, 'Llevar propuesta de plan mineral para el próximo contrato', '', null, { semana: numeroSemana(dSemana), anio: anioSemanaIso(dSemana) }),
  ];

  // ---------- Ventas ----------
  const ven = (n, c, p, f, cant, precio, opo) => {
    const prodc = e.productos.find((x) => x.id === P(p));
    const fecha = f.startsWith(String(anio - 1)) ? f : d(f);   // las del año anterior van con su fecha exacta
    return { id: V(n), clienteId: C(c), productoId: P(p), presentacion: prodc.presentacion, unidad: prodc.unidad, contenido: prodc.contenido, semana: numeroSemana(fecha), fecha,
      cantidad: cant, precioUnitario: precio, valorTotal: precio == null ? null : cant * precio, oportunidadId: opo ? O(opo) : null, cerradaEn: fecha, anuladaEn: null, actualizadoEn: ahora, version: 1 };
  };
  e.ventas = [
    ven(1, 1, 9, '2026-08-04', 30, 98000), ven(2, 1, 1, '2026-09-08', 20, 120000), ven(3, 1, 1, '2026-10-06', 25, 128000), ven(4, 2, 1, '2026-09-15', 40, 120000),
    ven(5, 2, 4, '2026-10-13', 60, 48500), ven(6, 3, 5, '2026-09-22', 35, 62000), ven(7, 4, 2, '2026-10-20', 50, 135000), ven(8, 5, 1, '2026-08-25', 100, 120000),
    ven(9, 5, 2, '2026-10-27', 80, 135000), ven(10, 6, 6, '2026-10-05', 12, 310000), ven(11, 7, 10, '2026-09-29', 90, 118000), ven(12, 8, 3, '2026-09-01', 60, 142000),
    ven(13, 9, 3, '2026-11-12', 150, 142000, 3), ven(14, 9, 1, '2026-10-12', 120, 128000), ven(15, 12, 2, '2026-11-09', 100, 135000, 6),
    ven(16, 10, 4, '2026-07-14', 30, 48500), ven(17, 3, 7, '2026-11-10', 20, null, 5),
  ];
  // Compras del AÑO ANTERIOR del cliente «por meses» (enero, abril, septiembre y diciembre): sirven para el pronóstico (SYS-FR-162)
  [[1, 20], [4, 18], [9, 10], [12, 5]].forEach(([mes, dia], i) => {
    e.ventas.push(ven(40 + i, 6, 6, `${anio - 1}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`, 10, 300000));
  });

  // ---------- Compras proyectadas (mes relativo al mes en curso) ----------
  const mesRel = (off) => { const f = agregarMeses(primerDiaDelMes(anio, Number(hoy.slice(5, 7))), off); return { anio: Number(f.slice(0, 4)), mes: Number(f.slice(5, 7)) }; };
  e.comprasProyectadas = [[1, 1, 1, 25], [1, 1, 2, 25], [1, 1, 3, 25], [2, 1, 1, 40], [5, 1, 1, 100], [5, 2, 1, 80], [9, 3, 1, 150], [9, 1, 1, 120], [12, 2, 1, 100]]
    .map(([c, p, off, cant], i) => ({ id: `cpr-${i + 1}`, clienteId: C(c), productoId: P(p), ...mesRel(off), cantidad: cant, actualizadoEn: ahora, version: 1 }));

  // ---------- Historial de conflictos (SYS-FR-077 y 123) ----------
  e.conflictos = [{ id: 'cf-1', tabla: 'clientes', registroId: C(2), campo: 'grupo', valorDescartado: 'Grupo Tequendama', dispositivo: 'Computador de escritorio', fecha: d('2026-11-12'), hora: '17:20', restaurado: false }];

  // ---------- Importaciones anteriores ----------
  e.importaciones = [
    { id: 1, archivo: 'Clientes_RTC_Enero2026.xlsx', fecha: '2026-01-16', estado: 'Confirmada', nuevos: 350, actualizados: 0, omitidos: 0, porResolver: 0, errores: 3 },
    { id: 2, archivo: 'Ventas_RTC_Octubre2026.xlsx', fecha: d('2026-11-01'), estado: 'Confirmada', nuevos: 148, actualizados: 12, omitidos: 25, porResolver: 0, errores: 2 },
  ];

  e.derivados = recalcularDerivados(e, hoy);
  e.ultimaSincronizacion = ahora;
  return e;
}

// Auditoría de ejemplo (SYS-SEC-020); vive aparte de los datos para que sobreviva a una restauración
export function crearAuditoriaSemilla(hoy) {
  const d = (iso) => agregarDias(hoy, diasEntre(REF, iso));
  return [
    { id: 1, tipo: 'Inicio de sesión', fecha: d('2026-11-16'), hora: '07:45', detalle: 'Inicio de sesión desde Android' },
    { id: 2, tipo: 'Recuperación de contraseña', fecha: d('2026-11-10'), hora: '14:00', detalle: 'Solicitud de enlace de recuperación' },
    { id: 3, tipo: 'Carga de documento', fecha: d('2026-11-02'), hora: '15:10', detalle: 'Documento de tipo RUT' },
    { id: 4, tipo: 'Eliminación de documento', fecha: d('2026-11-03'), hora: '09:30', detalle: 'Documento duplicado' },
    { id: 5, tipo: 'Importación de Excel', fecha: d('2026-11-01'), hora: '08:20', detalle: 'Ventas_RTC_Octubre2026.xlsx' },
    { id: 6, tipo: 'Cierre de venta', fecha: d('2026-10-27'), hora: '14:00', detalle: 'Venta cerrada' },
  ];
}

export { normalizarNIT, normalizarFinca };
