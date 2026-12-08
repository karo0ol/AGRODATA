import { describe, it, expect } from 'vitest';
import { crearEstadoSemilla } from '../store/semilla.js';
import { clasificarSeguimiento, frecuenciaCalculada, recalcularDerivados } from './seguimiento.js';
import { resumirCompromisos, textoCumplimiento, validarCompromiso } from './compromisos.js';
import { validarVisita, clientesSinVisita, aplicarTransiciones } from './visitas.js';
import { totalesVentas } from './ventas.js';
import { recordatoriosActivos, generarRecordatorios } from './recordatorios.js';
import { pareceNombreDePersona, calcularDV, normalizarFinca } from '../utils/texto.js';
import { semanasDelAnio, numeroSemana, lunesDeSemanaIso, agregarMeses } from '../utils/fechas.js';
import { anonimizarCliente } from './anonimizar.js';

const HOY = '2026-12-05';
const base = () => crearEstadoSemilla(HOY);

describe('M6 · Seguimiento por frecuencia (SYS-FR-055, 059, 137, 162)', () => {
  const armar = (ultimaCompraHaceDias, frecuencia = 30, tol = 20, estadoCliente = 'Activo') => {
    const e = base();
    e.perfil.tolerancia = tol;
    e.clientes = [{ ...e.clientes[0], estado: estadoCliente }];
    e.ventas = [];
    e.derivados = { [e.clientes[0].id]: { frecuencia, numCompras: 5, ultimaCompra: new Date(Date.UTC(2026, 11, 5 - ultimaCompraHaceDias)).toISOString().slice(0, 10), mesesAnioAnterior: [] } };
    return e;
  };
  it('frecuencia 30 y última compra hace 45 días: aparece', () => expect(clasificarSeguimiento(armar(45), HOY).requieren).toHaveLength(1));
  it('hace 33 días queda dentro de la tolerancia del 20 %: no aparece', () => expect(clasificarSeguimiento(armar(33), HOY).requieren).toHaveLength(0));
  it('con tolerancia 5 % el de 33 días sí aparece', () => expect(clasificarSeguimiento(armar(33, 30, 5), HOY).requieren).toHaveLength(1));
  it('un cliente inactivo atrasado no aparece', () => expect(clasificarSeguimiento(armar(60, 30, 20, 'Inactivo'), HOY).requieren).toHaveLength(0));
  it('la frecuencia ajustada manda sobre la calculada', () => {
    const e = armar(33); e.clientes[0].frecuenciaAjustada = 10;
    expect(clasificarSeguimiento(e, HOY).requieren).toHaveLength(1);
  });
  it('frecuencia = promedio de días entre compras; con una sola compra no hay', () => {
    expect(frecuenciaCalculada(['2026-01-01', '2026-01-31', '2026-03-02'])).toBe(30);
    expect(frecuenciaCalculada(['2026-01-01'])).toBeNull();
  });
  it('cliente con una sola compra va a «sin frecuencia» y no a seguimiento', () => {
    const e = base();
    const c = e.clientes[0];
    e.clientes = [c]; e.ventas = e.ventas.filter((v) => v.clienteId === c.id).slice(0, 1);
    e.derivados = recalcularDerivados(e, HOY);
    const r = clasificarSeguimiento(e, HOY);
    expect(r.sinFrecuencia.map((x) => x.cliente.id)).toContain(c.id);
    expect(r.requieren).toHaveLength(0);
  });
  it('cliente «por meses»: solo se marca en un mes pronosticado sin compra', () => {
    const e = base();
    const c = e.clientes.find((x) => x.patronCompra === 'Por meses');
    e.clientes = [c];
    e.ventas = e.ventas.filter((v) => v.clienteId === c.id && v.fecha.startsWith('2025-') && ['2025-01-20', '2025-04-18'].includes(v.fecha));
    e.comprasProyectadas = [];
    e.derivados = recalcularDerivados(e, '2026-02-10');
    expect(clasificarSeguimiento(e, '2026-02-10').requieren).toHaveLength(0);   // febrero: no pronosticado
    e.derivados = recalcularDerivados(e, '2026-04-01');
    expect(clasificarSeguimiento(e, '2026-04-01').requieren).toHaveLength(1);   // 1 de abril sin compra
    e.ventas.push({ ...e.ventas[0], id: 'x', fecha: '2026-04-02' });
    e.derivados = recalcularDerivados(e, '2026-04-02');
    expect(clasificarSeguimiento(e, '2026-04-02').requieren).toHaveLength(0);   // ya compró en abril
  });
});

describe('M4 · Compromisos (SYS-FR-038, 041)', () => {
  it('cumplimiento 3 cumplidos, 1 incumplido y 2 pendientes = 75 %', () => {
    const r = resumirCompromisos([...Array(3).fill({ estado: 'Cumplido' }), { estado: 'Incumplido' }, ...Array(2).fill({ estado: 'Pendiente' })]);
    expect(r.porcentaje).toBe(75);
  });
  it('solo pendientes = «Sin datos»', () => expect(textoCumplimiento(resumirCompromisos([{ estado: 'Pendiente' }]).porcentaje)).toBe('Sin datos'));
  it('muestra y promoción sin producto se rechazan; marketing no lo exige; acción/otro es opcional', () => {
    const ok = { descripcion: 'x', fecha: '2026-12-10' };
    expect(validarCompromiso({ ...ok, tipo: 'Muestra' })).toMatch(/producto/);
    expect(validarCompromiso({ ...ok, tipo: 'Promoción comercial' })).toMatch(/producto/);
    expect(validarCompromiso({ ...ok, tipo: 'Apoyo en marketing' })).toBe('');
    expect(validarCompromiso({ ...ok, tipo: 'Acción / otro' })).toBe('');
    expect(validarCompromiso({ tipo: 'Acción / otro', descripcion: 'x', semana: 50, anio: 2026 })).toBe('');
  });
});

describe('M3 · Reglas de visitas (SYS-FR-104 a 108, 111, 142)', () => {
  const e0 = () => {
    const e = base();
    const cli = e.clientes.find((c) => c.estado === 'Activo');
    e.actividades = [{ id: 'a', tipo: 'Visita', clienteId: cli.id, estado: 'Programada', fecha: '2026-12-10', hora: '09:00', semana: 50, anio: 2026 }];
    return { e, cli };
  };
  it('fecha de ayer al programar: rechazada; hoy: aceptada; realizada con ayer: aceptada', () => {
    const { e, cli } = e0();
    expect(validarVisita(e, { clienteId: cli.id, fecha: '2026-12-04', realizada: false }, HOY).errores).toHaveLength(1);
    expect(validarVisita(e, { clienteId: cli.id, fecha: '2026-12-05', realizada: false }, HOY).errores).toHaveLength(0);
    expect(validarVisita(e, { clienteId: cli.id, fecha: '2026-12-04', realizada: true }, HOY).errores).toHaveLength(0);
  });
  it('misma fecha y hora del mismo cliente: bloqueo', () => {
    const { e, cli } = e0();
    expect(validarVisita(e, { clienteId: cli.id, fecha: '2026-12-10', hora: '09:00' }, HOY).errores.length).toBe(1);
  });
  it('9:15 → advertencia; 10:00 → sin advertencia', () => {
    const { e, cli } = e0();
    expect(validarVisita(e, { clienteId: cli.id, fecha: '2026-12-10', hora: '09:15' }, HOY).advertencias.length).toBe(1);
    expect(validarVisita(e, { clienteId: cli.id, fecha: '2026-12-10', hora: '10:00' }, HOY).advertencias.length).toBe(0);
  });
  it('otro cliente a la misma fecha y hora: advertencia', () => {
    const { e, cli } = e0();
    const otro = e.clientes.find((c) => c.id !== cli.id && c.estado === 'Activo');
    expect(validarVisita(e, { clienteId: otro.id, fecha: '2026-12-10', hora: '09:00' }, HOY).advertencias.length).toBe(1);
  });
  it('sin hora el mismo día del mismo cliente: advertencia (SYS-FR-142)', () => {
    const { e, cli } = e0();
    expect(validarVisita(e, { clienteId: cli.id, fecha: '2026-12-10', hora: '' }, HOY).advertencias.length).toBe(1);
  });
  it('congreso en la semana: advertencia en cualquier día de esa semana', () => {
    const { e, cli } = e0();
    e.actividades.push({ id: 'c', tipo: 'Congreso', fecha: '2026-12-09', objetivo: 'Feria', semana: 50, anio: 2026 });
    expect(validarVisita(e, { clienteId: cli.id, fecha: '2026-12-11', hora: '15:00' }, HOY).advertencias.length).toBe(1);
    expect(validarVisita(e, { clienteId: cli.id, fecha: '2026-12-18', hora: '15:00' }, HOY).advertencias.length).toBe(0);
  });
  it('a un cliente inactivo no se le programan visitas', () => {
    const { e } = e0();
    const inactivo = e.clientes.find((c) => c.estado === 'Inactivo');
    expect(validarVisita(e, { clienteId: inactivo.id, fecha: '2026-12-20' }, HOY).errores.length).toBe(1);
  });
});

describe('M3 · Alertas y estados (SYS-FR-033, 155)', () => {
  it('visita programada con fecha de ayer pasa a «Sin registrar»; los controles no', () => {
    const r = aplicarTransiciones([
      { id: 1, tipo: 'Visita', estado: 'Programada', fecha: '2026-12-04' },
      { id: 2, tipo: 'Control 3 meses', estado: 'Programada', fecha: '2026-12-04' },
      { id: 3, tipo: 'Visita', estado: 'Programada', fecha: '2026-12-05' },
    ], HOY, 'x');
    expect(r.map((a) => a.estado)).toEqual(['Sin registrar', 'Programada', 'Programada']);
  });
  it('«sin registrar» cuenta como visita; cliente inactivo no aparece', () => {
    const e = base();
    const c = e.clientes.find((x) => x.estado === 'Activo');
    e.clientes = [c, e.clientes.find((x) => x.estado === 'Inactivo')];
    e.actividades = [{ id: 'v', tipo: 'Visita', clienteId: c.id, estado: 'Sin registrar', fecha: '2026-11-25' }];
    expect(clientesSinVisita(e, HOY)).toHaveLength(0);
    e.actividades[0].fecha = '2026-10-20';
    expect(clientesSinVisita(e, HOY)).toHaveLength(1);
  });
});

describe('Ventas (SYS-FR-047, 049, 061, 147)', () => {
  it('10 ventas con 2 sin valor: total, envases por unidad y leyenda', () => {
    const ventas = Array.from({ length: 10 }, (_, i) => ({ cantidad: 2, contenido: 50, unidad: 'Kilogramo', valorTotal: i < 8 ? 100 : null }));
    const t = totalesVentas(ventas);
    expect(t.valor).toBe(800); expect(t.sinValor).toBe(2); expect(t.envases).toBe(20); expect(t.porUnidad.Kilogramo).toBe(1000);
  });
  it('las anuladas no cuentan', () => expect(totalesVentas([{ cantidad: 5, valorTotal: 10, anuladaEn: '2026-12-01' }, { cantidad: 1, valorTotal: 1 }]).envases).toBe(1));
});

describe('Recordatorios (SYS-FR-032, 040, 138)', () => {
  it('actividad de mañana genera aviso hoy, sin nombres en el texto push', () => {
    const e = base();
    e.actividades = [{ id: 'a', tipo: 'Visita', clienteId: e.clientes[0].id, estado: 'Programada', fecha: '2026-12-06' }];
    e.compromisos = []; e.comprasProyectadas = [];
    const r = recordatoriosActivos(e, HOY);
    expect(r).toHaveLength(1);
    expect(r[0].mensajeGenerico).not.toContain(e.clientes[0].nombre);
  });
  it('una visita cancelada no genera recordatorio', () => {
    const e = base();
    e.actividades = [{ id: 'a', tipo: 'Visita', clienteId: e.clientes[0].id, estado: 'Cancelada', fecha: '2026-12-06' }];
    e.compromisos = []; e.comprasProyectadas = [];
    expect(recordatoriosActivos(e, HOY)).toHaveLength(0);
  });
  it('compra proyectada: 7 días antes del mes y el primer día', () => {
    const e = base();
    e.actividades = []; e.compromisos = [];
    e.comprasProyectadas = [{ id: 1, clienteId: e.clientes[0].id, productoId: 'p', anio: 2027, mes: 1, cantidad: 5 }];
    const fechas = generarRecordatorios(e).map((r) => r.fechaAviso).sort();
    expect(fechas).toEqual(['2026-12-25', '2027-01-01']);
  });
  it('compromiso solo con semana aparece desde el lunes de esa semana', () => {
    const e = base();
    e.actividades = []; e.comprasProyectadas = [];
    e.compromisos = [{ id: 'k', clienteId: e.clientes[0].id, estado: 'Pendiente', tipo: 'Muestra', fecha: null, semana: 50, anio: 2026 }];
    expect(recordatoriosActivos(e, '2026-12-07')).toHaveLength(1);
    expect(recordatoriosActivos(e, '2026-12-06')).toHaveLength(0);
  });
});

describe('Anonimización (SYS-FR-122, 152)', () => {
  it('borra datos personales y textos, conserva ventas y permite varios anonimizados', () => {
    const e = base();
    const id = e.clientes[0].id;
    const ventasAntes = e.ventas.filter((v) => v.clienteId === id).length;
    const r = anonimizarCliente(e, id, HOY).estado;
    const c = r.clientes.find((x) => x.id === id);
    expect(c.nombre).toBe(''); expect(c.nit).toBe(''); expect(c.anonimizadoEn).toBe(HOY);
    expect(r.ventas.filter((v) => v.clienteId === id)).toHaveLength(ventasAntes);
    expect(r.documentos.filter((d) => d.clienteId === id)).toHaveLength(0);
    expect(r.actividades.filter((a) => a.clienteId === id).every((a) => a.notas === '')).toBe(true);
    const r2 = anonimizarCliente(r, e.clientes[1].id, HOY).estado;
    expect(r2.clientes.filter((x) => x.anonimizadoEn)).toHaveLength(2);
  });
});

describe('Utilidades', () => {
  it('DV de la DIAN', () => { expect(calcularDV('800197268')).toBe('4'); expect(calcularDV('860034313')).toBe('7'); });
  it('2026 tiene 53 semanas ISO y la 53 empieza el 28 de diciembre', () => {
    expect(semanasDelAnio(2026)).toBe(53); expect(semanasDelAnio(2025)).toBe(52);
    expect(lunesDeSemanaIso(2026, 53)).toBe('2026-12-28'); expect(numeroSemana('2027-01-01')).toBe(53);
  });
  it('sumar meses respeta fin de mes', () => expect(agregarMeses('2026-08-31', 6)).toBe('2027-02-28'));
  it('finca normalizada', () => expect(normalizarFinca('  Finca  Él Rosal ')).toBe('FINCA EL ROSAL'));
  it('detecta posibles nombres de persona', () => {
    expect(pareceNombreDePersona('Habló con Juan Pérez sobre el pedido')).toBe(true);
    expect(pareceNombreDePersona('Visitó a don Carlos para cotizar')).toBe(true);
    expect(pareceNombreDePersona('Quedaron de definir el pedido de diciembre.')).toBe(false);
  });
});
