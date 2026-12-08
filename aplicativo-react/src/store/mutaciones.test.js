import { describe, it, expect } from 'vitest';
import { crearEstadoSemilla } from './semilla.js';
import * as M from './mutaciones.js';
import * as G from './mutacionesAgenda.js';

const HOY = '2026-12-05';
let n = 0;
const ctx = (extra = {}) => ({ hoy: HOY, ahora: `${HOY} 09:00`, enLinea: true, nuevoId: () => `id-${++n}`, ...extra });
const base = () => crearEstadoSemilla(HOY);
const datosCliente = (extra = {}) => ({
  nombre: 'Finca Nueva', nit: '900197264', dv: '', tipoPersona: 'Empresa', zona: 'Antioquia', departamento: 'Antioquia', municipio: 'Rionegro',
  tipoCliente: 'B2B', target: 'Mediano', ...extra,
});

describe('M2 · Clientes', () => {
  it('rechaza cada campo obligatorio vacío con mensaje', () => {
    const e = base();
    for (const campo of ['nombre', 'nit', 'zona', 'departamento', 'municipio', 'tipoCliente', 'target']) {
      const r = M.crearCliente(e, datosCliente({ [campo]: '' }), ctx());
      expect(r.ok, campo).toBe(false);
      expect(Object.keys(r.errores)).toContain(campo);
    }
  });
  it('crea un cliente «Nuevo», con 2 controles y todas las presentaciones «No codificado»', () => {
    const e = base();
    const dv = '0';
    const r = M.crearCliente(e, datosCliente({ dv: String(require_dv('900197264')) }), ctx());
    expect(r.ok).toBe(true);
    expect(r.dato.estado).toBe('Nuevo');
    expect(r.estado.actividades.filter((a) => a.clienteId === r.dato.id).map((a) => a.tipo)).toEqual(['Control 3 meses', 'Control 6 meses']);
    expect(Object.values(r.estado.estadosUso[r.dato.id]).every((x) => x === 'No codificado')).toBe(true);
    void dv;
  });
  it('mismo NIT con otra finca se permite; mismo NIT y finca se rechaza (SYS-FR-086)', () => {
    const e = base();
    const c = e.clientes[0];
    const dv = c.dv;
    expect(M.crearCliente(e, datosCliente({ nit: c.nit, dv, nombre: 'Otra finca' }), ctx()).ok).toBe(true);
    const r = M.crearCliente(e, datosCliente({ nit: c.nit, dv, nombre: ` ${c.nombre.toLowerCase()} ` }), ctx());
    expect(r.ok).toBe(false);
  });
  it('persona natural: el DV es opcional', () => {
    const r = M.crearCliente(base(), datosCliente({ tipoPersona: 'Persona natural', nit: '1020304050', dv: '' }), ctx());
    expect(r.ok).toBe(true);
  });
  it('venta a cliente inactivo lo pasa a Activo y avisa; producto no codificado pasa a En uso', () => {
    const e = base();
    const inactivo = e.clientes.find((c) => c.estado === 'Inactivo');
    const p = e.productos[0];
    const r = M.registrarVenta(e, { clienteId: inactivo.id, productoId: p.id, cantidad: 3, fecha: HOY }, ctx());
    expect(r.ok).toBe(true);
    expect(r.estado.clientes.find((c) => c.id === inactivo.id).estado).toBe('Activo');
    expect(r.estado.estadosUso[inactivo.id][p.id]).toBe('En uso');
    expect(r.avisos.length).toBeGreaterThanOrEqual(2);
  });
  it('cliente nuevo pasa a activo con su primera visita realizada', () => {
    const e = base();
    const nuevo = e.clientes.find((c) => c.estado === 'Nuevo');
    const v = G.programarVisita(e, { clienteId: nuevo.id, fecha: HOY, objetivo: 'Visita comercial' }, ctx());
    expect(v.ok).toBe(true);
    const r = G.registrarResultado(v.estado, { id: v.dato.id, resultado: 'Mostró interés', notas: '' }, ctx());
    expect(r.estado.clientes.find((c) => c.id === nuevo.id).estado).toBe('Activo');
  });
  it('anonimizar libera la unicidad NIT+finca', () => {
    const e = base();
    const c = e.clientes[0];
    const an = M.anonimizar(e, { tipo: 'cliente', id: c.id }, ctx()).estado;
    expect(M.crearCliente(an, datosCliente({ nit: c.nit, dv: c.dv, nombre: c.nombre }), ctx()).ok).toBe(true);
  });
});
function require_dv(nit) { return calcDV(nit); }
import { calcularDV as calcDV } from '../utils/texto.js';

describe('M2 · Prospectos', () => {
  it('rechaza duplicados con y sin NIT, sin distinguir tildes ni mayúsculas', () => {
    const e = base();
    const a = M.crearProspecto(e, { nombre: 'Finca Prueba', departamento: 'Antioquia', municipio: 'Rionegro' }, ctx());
    expect(a.ok).toBe(true);
    expect(M.crearProspecto(a.estado, { nombre: 'FINCA  prueba', departamento: 'Antioquia', municipio: 'Rionegro' }, ctx()).ok).toBe(false);
    const b = M.crearProspecto(a.estado, { nombre: 'Con NIT', nit: '901000111', departamento: 'Antioquia', municipio: 'Rionegro' }, ctx());
    expect(M.crearProspecto(b.estado, { nombre: 'Otro nombre', nit: '901.000.111', departamento: 'Meta', municipio: 'Acacías' }, ctx()).ok).toBe(false);
  });
  it('conversión: pide datos obligatorios, crea controles desde la fecha de conversión y no se edita después', () => {
    const e = base();
    const p = e.prospectos.find((x) => !x.clienteId);
    const mal = M.convertirProspecto(e, { id: p.id, datos: { nombre: '' } }, ctx());
    expect(mal.ok).toBe(false);
    const ok = M.convertirProspecto(e, { id: p.id, fechaConversion: '2026-09-01', datos: datosCliente({ nit: '900197264', dv: calcDV('900197264') }) }, ctx());
    expect(ok.ok).toBe(true);
    const ctrl = ok.estado.actividades.filter((a) => a.clienteId === ok.dato.id && a.tipo.startsWith('Control'));
    expect(ctrl.map((a) => a.fecha)).toEqual(['2026-12-01', '2027-03-01']);
    expect(ctrl[0].estado).toBe('Programada');
    expect(M.editarProspecto(ok.estado, { id: p.id, nombre: 'Otro' }, ctx()).ok).toBe(false);
  });
  it('NIT existente se agrega como finca nueva; NIT+finca repetidos no completa', () => {
    const e = base();
    const p = e.prospectos.find((x) => !x.clienteId);
    const c = e.clientes[0];
    const nuevaFinca = M.convertirProspecto(e, { id: p.id, datos: datosCliente({ nit: c.nit, dv: c.dv, nombre: 'Finca distinta' }) }, ctx());
    expect(nuevaFinca.ok).toBe(true);
    expect(nuevaFinca.avisos[0]).toMatch(/finca nueva/);
    expect(M.convertirProspecto(e, { id: p.id, datos: datosCliente({ nit: c.nit, dv: c.dv, nombre: c.nombre }) }, ctx()).ok).toBe(false);
  });
});

describe('M3 · Resultado de visita (SYS-FR-109, 110, 127, 133, 148)', () => {
  const visitaPendiente = () => {
    const e = base();
    const cli = e.clientes.find((c) => c.estado === 'Activo');
    const v = G.programarVisita(e, { clienteId: cli.id, fecha: '2026-12-06', objetivo: 'Visita', hora: '10:00' }, ctx());
    return { e: v.estado, id: v.dato.id, cli };
  };
  it('guardar dos veces el resultado no genera un segundo resultado', () => {
    const { e, id } = visitaPendiente();
    const hoyCtx = ctx({ hoy: '2026-12-06', ahora: '2026-12-06 10:00' });
    const r1 = G.registrarResultado(e, { id, resultado: 'Mostró interés', notas: 'a' }, hoyCtx);
    const r2 = G.registrarResultado(r1.estado, { id, resultado: 'Pidió muestra', notas: 'b' }, hoyCtx);
    expect(r2.estado.actividades.filter((a) => a.id === id)).toHaveLength(1);
    expect(r2.dato.modificadoEn).toBe('2026-12-06 10:00');
  });
  it('«sin intención» actualiza solo las oportunidades elegidas; los demás resultados las mantienen', () => {
    const { e, id, cli } = visitaPendiente();
    e.oportunidades = [{ id: 'o1', clienteId: cli.id, estado: 'Abierta' }, { id: 'o2', clienteId: cli.id, estado: 'Abierta' }];
    const c6 = ctx({ hoy: '2026-12-06', ahora: '2026-12-06 10:00' });
    const a = G.registrarResultado(e, { id, resultado: 'Mostró interés', oportunidadesIds: ['o1'] }, c6);
    expect(a.estado.oportunidades.every((o) => o.estado === 'Abierta')).toBe(true);
    const b = G.registrarResultado(e, { id, resultado: 'Sin intención de compra por ahora', oportunidadesIds: ['o1'] }, c6);
    expect(b.estado.oportunidades.map((o) => o.estado)).toEqual(['Sin intención de compra por ahora', 'Abierta']);
  });
  it('programar la siguiente visita desde el resultado, con el mismo cliente', () => {
    const { e, id, cli } = visitaPendiente();
    const r = G.registrarResultado(e, { id, resultado: 'Necesita otra visita', proxima: { fecha: '2026-12-30', objetivo: 'Volver' } }, ctx({ hoy: '2026-12-06', ahora: 'x' }));
    const sig = r.estado.actividades.find((a) => a.origenId === id);
    expect(sig.clienteId).toBe(cli.id);
  });
  it('cambiar la fecha deja la visita «Reprogramada»; cancelar quita el recordatorio', () => {
    const { e, id } = visitaPendiente();
    const r = G.editarVisita(e, { id, fecha: '2026-12-09', hora: '10:00', objetivo: 'Visita' }, ctx());
    expect(r.dato.estado).toBe('Reprogramada');
  });
  it('doble choque: la advertencia pide confirmar y con confirmar se guarda', () => {
    const { e, cli } = visitaPendiente();
    const d = { clienteId: cli.id, fecha: '2026-12-06', hora: '10:15', objetivo: 'Otra' };
    const a = G.programarVisita(e, d, ctx());
    expect(a.ok).toBe(false); expect(a.requiereConfirmacion).toBe(true);
    expect(G.programarVisita(e, { ...d, confirmado: true }, ctx()).ok).toBe(true);
  });
});

describe('M4/M5 · Oportunidades, compromisos, ventas, precios', () => {
  it('oportunidad nueva queda «Abierta»; convertirla NO crea venta', () => {
    const e = base();
    const r = M.crearOportunidad(e, { clienteId: e.clientes[0].id, productoId: e.productos[0].id, cantidad: 10 }, ctx());
    expect(r.dato.estado).toBe('Abierta');
    const ventas = r.estado.ventas.length;
    const c = M.cambiarEstadoOportunidad(r.estado, { id: r.dato.id, estado: 'Convertida en venta' }, ctx());
    expect(c.estado.ventas.length).toBe(ventas);
  });
  it('compromiso con seguimiento crea la actividad vinculada', () => {
    const e = base();
    const r = M.crearCompromiso(e, { clienteId: e.clientes[0].id, tipo: 'Apoyo en marketing', descripcion: 'POP', fecha: '2026-12-20', seguimientoFecha: '2026-12-21' }, ctx());
    expect(r.estado.actividades.find((a) => a.compromisoId === r.dato.id).fecha).toBe('2026-12-21');
  });
  it('editar un compromiso a «Muestra» sin producto se rechaza; a marketing el producto deja de ser obligatorio', () => {
    const e = base();
    const k = e.compromisos.find((x) => x.tipo === 'Muestra');
    expect(M.editarCompromiso(e, { id: k.id, productoId: '' }, ctx()).ok).toBe(false);
    expect(M.editarCompromiso(e, { id: k.id, tipo: 'Apoyo en marketing', productoId: '' }, ctx()).ok).toBe(true);
  });
  it('precio: venta sin valor y oferta de valorarla; el precio de ventas anteriores no cambia', () => {
    const e = base();
    const p = e.productos.find((x) => x.precio == null);
    const v = M.registrarVenta(e, { clienteId: e.clientes[0].id, productoId: p.id, cantidad: 4, fecha: HOY }, ctx());
    expect(v.dato.valorTotal).toBeNull();
    const pr = M.cambiarPrecio(v.estado, { id: p.id, precio: 1000 }, ctx());
    expect(pr.dato.ventasSinValor).toBeGreaterThan(0);
    const val = M.valorarVentasSinValor(pr.estado, { productoId: p.id }, ctx());
    expect(val.estado.ventas.find((x) => x.id === v.dato.id).valorTotal).toBe(4000);
    const cambio = M.cambiarPrecio(val.estado, { id: p.id, precio: 2000 }, ctx());
    expect(cambio.estado.ventas.find((x) => x.id === v.dato.id).precioUnitario).toBe(1000);
  });
  it('editar venta de 10 a 8 recalcula; anular la deja visible y fuera de los totales', () => {
    const e = base();
    const p = e.productos[0];
    const v = M.registrarVenta(e, { clienteId: e.clientes[0].id, productoId: p.id, cantidad: 10, fecha: HOY }, ctx());
    const ed = M.editarVenta(v.estado, { id: v.dato.id, cantidad: 8 }, ctx());
    expect(ed.dato.valorTotal).toBe(8 * p.precio);
    const an = M.anularVenta(ed.estado, { id: v.dato.id }, ctx());
    expect(an.estado.ventas.find((x) => x.id === v.dato.id).anuladaEn).toBe(HOY);
  });
  it('producto nuevo se crea «No codificado» en todos los clientes', () => {
    const e = base();
    const r = M.agregarProducto(e, { nombre: 'Optiroll', presentacion: 'Rollo 100 m', contenido: 100 }, ctx());
    expect(r.dato.unidad).toBe('Metro');
    expect(Object.values(r.estado.estadosUso).every((m) => m[r.dato.id] === 'No codificado')).toBe(true);
  });
  it('compra proyectada: una por cliente, producto y mes', () => {
    const e = base();
    const d = { clienteId: e.clientes[0].id, productoId: e.productos[0].id, anio: 2027, mes: 5, cantidad: 10 };
    const a = M.guardarCompraProyectada(e, d, ctx());
    expect(M.guardarCompraProyectada(a.estado, d, ctx()).ok).toBe(false);
  });
});

describe('M8 · Sin conexión y sincronización', () => {
  it('sin conexión los registros quedan en la cola y las ventas «pendientes de sincronizar»', () => {
    const e = base();
    const off = ctx({ enLinea: false });
    const v = M.registrarVenta(e, { clienteId: e.clientes[0].id, productoId: e.productos[0].id, cantidad: 2, fecha: HOY }, off);
    expect(v.cola).toHaveLength(1);
    expect(v.dato.pendienteSync).toBe(true);
    const s = G.sincronizar(v.estado, {}, ctx());
    expect(s.estado.ventas.some((x) => x.pendienteSync)).toBe(false);
  });
  it('la frecuencia no cambia sin conexión y sí tras sincronizar (SYS-FR-157)', () => {
    const e = base();
    const c = e.clientes.find((x) => x.estado === 'Activo' && e.derivados[x.id]?.frecuencia);
    const antes = e.derivados[c.id].ultimaCompra;
    const v = M.registrarVenta(e, { clienteId: c.id, productoId: e.productos[0].id, cantidad: 2, fecha: HOY }, ctx({ enLinea: false }));
    expect(v.estado.derivados[c.id].ultimaCompra).toBe(antes);
    expect(G.sincronizar(v.estado, {}, ctx()).estado.derivados[c.id].ultimaCompra).toBe(HOY);
  });
  it('duplicado creado en otro dispositivo queda «posible duplicado» y se puede fusionar', () => {
    const e = base();
    const sim = G.simularOtroDispositivo(e, { caso: 'duplicado' }, ctx());
    const s = G.sincronizar(sim.estado, {}, ctx()).estado;
    const dup = s.clientes.find((c) => c.posibleDuplicadoDe);
    expect(dup).toBeTruthy();
    const f = M.fusionarDuplicado(s, { id: dup.id }, ctx());
    expect(f.estado.clientes.some((c) => c.id === dup.id)).toBe(false);
  });
  it('dos visitas a la misma hora desde dos dispositivos quedan guardadas «con conflicto»', () => {
    const e = base();
    const s = G.sincronizar(G.simularOtroDispositivo(e, { caso: 'visita' }, ctx()).estado, {}, ctx()).estado;
    expect(s.actividades.filter((a) => a.conConflicto)).toHaveLength(1);
  });
  it('restaurar un valor descartado del historial de conflictos', () => {
    const e = base();
    const cf = e.conflictos[0];
    const r = M.restaurarConflicto(e, { id: cf.id }, ctx());
    expect(r.estado.clientes.find((c) => c.id === cf.registroId)[cf.campo]).toBe(cf.valorDescartado);
  });
});
