import { describe, it, expect } from 'vitest';
import { crearEstadoSemilla } from '../store/semilla.js';
import { leerEncabezados, analizarImportacion, aplicarImportacion, resumirImportacion } from './importacion.js';
import { calcularDV } from '../utils/texto.js';

const HOY = '2026-12-05';
let n = 0;
const ctx = { hoy: HOY, ahora: `${HOY} 09:00`, nuevoId: () => `i${++n}` };
const nitDv = (nit) => `${nit}-${calcularDV(nit)}`;
const fila = (extra) => ({
  NUMERO: 1, NIT: nitDv('900555111'), FINCA: 'Finca Uno', CIUDAD: 'Rionegro', ZONA: 'Antioquia', 'GRUPO/INDEPENDIENTE': 'Independiente',
  PRODUCTO: 'Foliar X', PRESENTACION: 'Botella 1 L', ESTADO: 'En uso', OPORTUNIDAD: '', 'SEMANA N': '', 'RESULTADO DE LA ACTIVIDAD': '', 'SEMANA DE COMPROMISO': '',
  'FECHA VENTA': '', 'CANT VENTA': '', 'V/R UNITARIO': '', 'VALOR TOTAL': '', ...extra,
});
const correr = (filas, estado = crearEstadoSemilla(HOY), decisiones = {}, op = {}) => {
  const l = leerEncabezados(filas);
  expect(l.ok, l.error).toBe(true);
  const a = analizarImportacion(l.filas, estado, ctx, { decisiones, ...op });
  return { a, estado };
};

describe('Importación · encabezados (SYS-FR-064)', () => {
  it('acepta espacios sobrantes y las 3 variantes de la columna de compromiso; rechaza encabezados distintos', () => {
    const base = fila({});
    const conEspacio = Object.fromEntries(Object.entries(base).map(([k, v]) => [k === 'NIT' ? 'NIT ' : k, v]));
    expect(leerEncabezados([conEspacio]).ok).toBe(true);
    for (const nombre of ['SEMANA DE COMPROMISO', 'ACCION/COMPROMISO', 'SEMANA ACCION/COMPROMISO', 'Acción/Compromiso']) {
      const { 'SEMANA DE COMPROMISO': _x, ...resto } = base;
      expect(leerEncabezados([{ ...resto, [nombre]: 5 }]).ok, nombre).toBe(true);
    }
    expect(leerEncabezados([{ A: 1, B: 2 }]).ok).toBe(false);
  });
});

describe('Importación · validación de filas', () => {
  it('sin NIT, con letras o con DV incorrecto → con error; cédula sin DV → se importa (SYS-FR-134)', () => {
    const { a } = correr([
      fila({ NIT: '', FINCA: 'A' }), fila({ NIT: 'ABC123', FINCA: 'B' }), fila({ NIT: '900555111-9', FINCA: 'C' }),
      fila({ NIT: '1020304050', FINCA: 'D' }), fila({ FINCA: 'E' }),
    ]);
    expect(a.filas.map((f) => f.estado)).toEqual(['Con error', 'Con error', 'Con error', 'Nueva', 'Nueva']);
  });
  it('municipio inexistente → error; repetido que la zona resuelve → asignado; repetido sin zona → error', () => {
    const e = crearEstadoSemilla(HOY);
    const { a } = correr([
      fila({ CIUDAD: 'Villa Inventada', FINCA: 'A' }),
      fila({ CIUDAD: 'La Unión', ZONA: 'Norte del Valle', FINCA: 'B' }),
      fila({ CIUDAD: 'La Unión', ZONA: 'Zona rara', FINCA: 'C' }),
    ], e);
    expect(a.filas.map((f) => f.estado)).toEqual(['Con error', 'Nueva', 'Con error']);
    expect(a.ops.find((o) => o.tipo === 'cliente' && o.datos.nombre === 'B').datos.departamento).toBe('Valle del Cauca');
  });
  it('zona distinta a la del municipio → advertencia que no bloquea (SYS-FR-088)', () => {
    const { a } = correr([fila({ ZONA: 'SABANA OCCIDENTE' })]);
    expect(a.filas[0].estado).toBe('Nueva');
    expect(a.filas[0].avisos.join(' ')).toMatch(/zona/i);
  });
  it('finca vacía → por resolver y se omite hasta decidir', () => {
    const { a } = correr([fila({ FINCA: '' })]);
    expect(a.filas[0].estado).toBe('Por resolver');
    expect(a.decisiones.some((d) => d.tipo === 'fincaVacia')).toBe(true);
  });
});

describe('Importación · aplicar y reimportar sin duplicar', () => {
  const archivo = () => [
    fila({ 'FECHA VENTA': '2026-11-20', 'CANT VENTA': 10, 'V/R UNITARIO': 50000, 'VALOR TOTAL': 500000, OPORTUNIDAD: 40 }),
    fila({ NIT: nitDv('900555222'), FINCA: 'Finca Dos', 'SEMANA N': '2026-12-10', 'RESULTADO DE LA ACTIVIDAD': 'Pendiente de cotizar', 'SEMANA DE COMPROMISO': 51 }),
    fila({ NIT: nitDv('900555222'), FINCA: 'Finca Dos', PRODUCTO: 'Otro', 'SEMANA N': '2026-12-10', 'RESULTADO DE LA ACTIVIDAD': 'Llevar muestra', 'SEMANA DE COMPROMISO': 'Sin semana' }),
  ];
  it('crea clientes «Activo» sin controles, productos, visita única con notas unidas, compromiso y venta con su valor', () => {
    const { a, estado } = correr(archivo());
    const { estado: nuevo, conteos } = aplicarImportacion(estado, a, {}, ctx);
    const cli = nuevo.clientes.filter((c) => ['Finca Uno', 'Finca Dos'].includes(c.nombre));
    expect(cli.map((c) => c.estado)).toEqual(['Activo', 'Activo']);
    expect(nuevo.actividades.filter((x) => cli.some((c) => c.id === x.clienteId) && x.tipo.startsWith('Control'))).toHaveLength(0);
    const dos = cli.find((c) => c.nombre === 'Finca Dos');
    const visitas = nuevo.actividades.filter((x) => x.clienteId === dos.id);
    expect(visitas).toHaveLength(1);
    expect(visitas[0].notas).toBe('Pendiente de cotizar / Llevar muestra');
    expect(visitas[0].resultado).toBeNull();
    expect(visitas[0].hora).toBe('');
    expect(visitas[0].estado).toBe('Programada');                  // fecha futura
    const k = nuevo.compromisos.filter((x) => x.clienteId === dos.id);
    expect(k).toHaveLength(1);                                     // «Sin semana» no crea compromiso
    expect(k[0]).toMatchObject({ tipo: 'Acción / otro', estado: 'Pendiente', semana: 51, anio: 2026 });
    const v = nuevo.ventas.find((x) => x.fecha === '2026-11-20');
    expect(v).toMatchObject({ cantidad: 10, precioUnitario: 50000, valorTotal: 500000 });
    expect(conteos.ventas).toBe(1);
  });
  it('importar dos veces el mismo archivo no duplica ventas, visitas, compromisos ni oportunidades', () => {
    const { a, estado } = correr(archivo());
    const uno = aplicarImportacion(estado, a, {}, ctx).estado;
    const { a: a2 } = correr(archivo(), uno);
    const dos = aplicarImportacion(uno, a2, {}, ctx).estado;
    expect(dos.ventas).toHaveLength(uno.ventas.length);
    expect(dos.compromisos).toHaveLength(uno.compromisos.length);
    expect(dos.oportunidades).toHaveLength(uno.oportunidades.length);
    expect(dos.actividades).toHaveLength(uno.actividades.length);
    expect(dos.clientes).toHaveLength(uno.clientes.length);
    expect(a2.decisiones.some((d) => d.tipo === 'visitaRepetida')).toBe(true);
  });
  it('visita con fecha pasada se crea «Realizada» sin resultado', () => {
    const { a, estado } = correr([fila({ 'SEMANA N': '2026-11-01', 'RESULTADO DE LA ACTIVIDAD': 'Se habló del pedido' })]);
    const r = aplicarImportacion(estado, a, {}, ctx).estado;
    expect(r.actividades.find((x) => x.objetivo.includes('importada')).estado).toBe('Realizada');
  });
  it('texto sin fecha se omite; el mismo texto repetido en todas las filas de la semana es una actividad del RTC', () => {
    const { a } = correr([
      fila({ FINCA: 'A', 'RESULTADO DE LA ACTIVIDAD': 'sin fecha' }),
      fila({ FINCA: 'B', 'SEMANA N': '2026-12-14', 'RESULTADO DE LA ACTIVIDAD': 'Congreso nacional de papa' }),
      fila({ FINCA: 'C', 'SEMANA N': '2026-12-14', 'RESULTADO DE LA ACTIVIDAD': 'Congreso nacional de papa' }),
    ]);
    expect(a.textosSinFecha).toBe(1);
    expect(a.actividadesRTC).toHaveLength(1);
    expect(a.ops.filter((o) => o.tipo === 'visita')).toHaveLength(0);
  });
  it('un cliente existente se omite mientras no se elija; con «actualizar» cambia el dato', () => {
    const e = crearEstadoSemilla(HOY);
    const c = e.clientes[0];
    const f = fila({ NIT: nitDv(c.nit), FINCA: c.nombre, CIUDAD: 'Madrid', ZONA: 'Sabana de Bogotá' });
    const { a } = correr([f], e);
    const sinElegir = aplicarImportacion(e, a, {}, ctx).estado;
    expect(sinElegir.clientes.find((x) => x.id === c.id).municipio).toBe(c.municipio);
    const dec = a.decisiones.find((d) => d.tipo === 'clienteExistente');
    const elegido = aplicarImportacion(e, a, { [dec.id]: 'actualizar' }, ctx).estado;
    expect(elegido.clientes.find((x) => x.id === c.id).municipio).toBe('Madrid');
    expect(resumirImportacion(a, {}).porResolver).toBeGreaterThan(0);
  });
  it('venta con otra cantidad → «con diferencias»; se omite sin decidir y con «actualizar» se corrige', () => {
    const e = crearEstadoSemilla(HOY);
    const v = e.ventas[0];
    const c = e.clientes.find((x) => x.id === v.clienteId); const p = e.productos.find((x) => x.id === v.productoId);
    const f = fila({ NIT: nitDv(c.nit), FINCA: c.nombre, CIUDAD: c.municipio, PRODUCTO: p.nombre, PRESENTACION: p.presentacion, 'FECHA VENTA': v.fecha, 'CANT VENTA': v.cantidad + 5, 'V/R UNITARIO': v.precioUnitario });
    const { a } = correr([f], e);
    const dec = a.decisiones.find((d) => d.tipo === 'ventaConDiferencias');
    expect(dec).toBeTruthy();
    expect(aplicarImportacion(e, a, {}, ctx).estado.ventas.find((x) => x.id === v.id).cantidad).toBe(v.cantidad);
    expect(aplicarImportacion(e, a, { [dec.id]: 'actualizar' }, ctx).estado.ventas.find((x) => x.id === v.id).cantidad).toBe(v.cantidad + 5);
  });
  it('fecha inválida, cantidad cero y valor distinto del calculado → advertencias', () => {
    const { a } = correr([
      fila({ FINCA: 'A', 'FECHA VENTA': '31/02/2026', 'CANT VENTA': 5 }), fila({ FINCA: 'B', 'FECHA VENTA': '2026-11-10', 'CANT VENTA': 0 }),
      fila({ FINCA: 'C', 'FECHA VENTA': '2026-11-10', 'CANT VENTA': 2, 'V/R UNITARIO': 100, 'VALOR TOTAL': 999 }),
    ]);
    expect(a.filas.every((f) => f.avisos.length > 0)).toBe(true);
  });
  it('venta de un producto «no codificado» → se importa y pasa a «En uso» avisándolo (SYS-FR-126)', () => {
    const { a, estado } = correr([fila({ ESTADO: 'No esta Codificado', 'FECHA VENTA': '2026-11-10', 'CANT VENTA': 2 })]);
    expect(a.cambiosUso).toHaveLength(1);
    const r = aplicarImportacion(estado, a, {}, ctx).estado;
    const c = r.clientes.find((x) => x.nombre === 'Finca Uno');
    expect(Object.values(r.estadosUso[c.id]).filter((u) => u === 'En uso')).toHaveLength(1);
  });
  it('mismo producto con estados distintos: por defecto queda «No codificado» (SYS-FR-140)', () => {
    const { a, estado } = correr([fila({ ESTADO: 'En uso' }), fila({ ESTADO: 'No esta Codificado' })]);
    expect(a.decisiones.some((d) => d.tipo === 'duplicidadUso')).toBe(true);
    const r = aplicarImportacion(estado, a, {}, ctx).estado;
    const c = r.clientes.find((x) => x.nombre === 'Finca Uno');
    expect(Object.values(r.estadosUso[c.id]).filter((u) => u === 'No codificado').length).toBe(r.productos.length);
  });
  it('un gremio nuevo se crea y los independientes quedan sin grupo (SYS-FR-143)', () => {
    const { a, estado } = correr([fila({ 'GRUPO/INDEPENDIENTE': 'Gremio Nuevo' }), fila({ FINCA: 'Otra', 'GRUPO/INDEPENDIENTE': 'INDEPENDIENTE' })]);
    expect(a.gruposNuevos).toEqual(['Gremio Nuevo']);
    const r = aplicarImportacion(estado, a, {}, ctx).estado;
    expect(r.catalogos.grupos).toContain('Gremio Nuevo');
    expect(r.clientes.find((c) => c.nombre === 'Otra').grupo).toBe('Independiente');
  });
});
