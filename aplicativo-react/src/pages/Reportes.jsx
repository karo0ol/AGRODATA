// Reportes: ventas, productos, uso y visitas por período (M7 · SYS-FR-061, 062, 079, 101, 102, 128, 129).
// Todos los reportes por período requieren conexión a internet (SYS-FR-079): sin conexión se avisa con la causa y la acción.
// Reglas comunes:
//   - Las ventas anuladas no cuentan. Las «sin valor» no suman al valor total y se avisa con una leyenda.
//   - Las cantidades se muestran en envases y en contenido por unidad (litros, kilogramos o metros, sin mezclarlos).
//   - Las oportunidades NO se cuentan como ventas (solo aparecen en «Potencial vs efectivo»).

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, WifiOff, Plus } from 'lucide-react';
import { useDatos } from '../hooks/useDatos.js';
import { useConexion } from '../hooks/useConexion.js';
import { useToast } from '../hooks/useToast.js';
import { useAuditoria } from '../hooks/useAuditoria.js';
import Boton from '../components/ui/Boton.jsx';
import Tabla from '../components/ui/Tabla.jsx';
import CampoTexto from '../components/ui/CampoTexto.jsx';
import Insignia from '../components/ui/Insignia.jsx';
import FormularioOportunidad from '../components/oportunidades/FormularioOportunidad.jsx';
import { totalesVentas, resumenCantidades, ventasVigentes, productosMasVendidos, potencialVsEfectivo } from '../dominio/ventas.js';
import { visitasPorCliente } from '../dominio/visitas.js';
import { formatearMoneda, SIGLA_UNIDAD } from '../utils/calculos.js';
import { descargarExcel } from '../utils/excel.js';

const TABS = ['Ventas por cliente', 'Ventas por zona y semana', 'Productos más vendidos', 'Uso de productos', 'Potencial vs efectivo', 'Visitas por cliente'];

export default function Reportes() {
  const { estado, hoy } = useDatos();
  const { enLinea } = useConexion();
  const mostrarToast = useToast();
  const auditar = useAuditoria();
  const [tab, setTab] = useState(TABS[0]);
  const [desde, setDesde] = useState(`${hoy.slice(0, 4)}-01-01`);
  const [hasta, setHasta] = useState(hoy);
  const [clienteProd, setClienteProd] = useState('');
  const [oportunidad, setOportunidad] = useState(null);
  const [zonaUso, setZonaUso] = useState('');

  const nombreCliente = (id) => { const c = estado.clientes.find((x) => x.id === id); return !c || c.anonimizadoEn ? 'Anonimizado' : c.nombre; };
  const nombreProducto = (id) => { const p = estado.productos.find((x) => x.id === id); return p ? `${p.nombre} · ${p.presentacion}` : '—'; };
  const ventasPeriodo = useMemo(() => ventasVigentes(estado.ventas).filter((v) => v.fecha >= desde && v.fecha <= hasta), [estado.ventas, desde, hasta]);
  const tot = totalesVentas(ventasPeriodo);

  const porCliente = useMemo(() => {
    const m = {};
    ventasPeriodo.forEach((v) => { (m[v.clienteId] ??= []).push(v); });
    return Object.entries(m).map(([id, vs]) => ({ id, nombre: nombreCliente(id), ...totalesVentas(vs) })).sort((x, y) => y.valor - x.valor);
  }, [ventasPeriodo, estado.clientes]);   // eslint-disable-line react-hooks/exhaustive-deps

  const porZonaSemana = useMemo(() => {
    const m = {};
    ventasPeriodo.forEach((v) => {
      const zona = estado.clientes.find((c) => c.id === v.clienteId)?.zona || 'Sin zona';
      const k = `${v.fecha.slice(0, 4)}|${v.semana}|${zona}`;
      (m[k] ??= { anio: v.fecha.slice(0, 4), semana: v.semana, zona, ventas: [] }).ventas.push(v);
    });
    return Object.entries(m).map(([id, g]) => ({ id, ...g, ...totalesVentas(g.ventas) })).sort((x, y) => (y.anio + String(y.semana).padStart(2, '0')).localeCompare(x.anio + String(x.semana).padStart(2, '0')) || x.zona.localeCompare(y.zona));
  }, [ventasPeriodo, estado.clientes]);

  const masVendidos = useMemo(() => productosMasVendidos(ventasPeriodo.filter((v) => !clienteProd || v.clienteId === clienteProd), 15), [ventasPeriodo, clienteProd]);
  const potencial = useMemo(() => potencialVsEfectivo(estado.oportunidades.filter((o) => o.estado === 'Abierta'), ventasPeriodo), [estado.oportunidades, ventasPeriodo]);
  const visitas = useMemo(() => visitasPorCliente(estado.actividades, desde, hasta), [estado.actividades, desde, hasta]);

  // Clientes (activos/nuevos) con presentaciones «No codificado» o «Sin uso» (SYS-FR-101)
  const sinUso = useMemo(() => {
    const filas = [];
    estado.clientes.filter((c) => !c.anonimizadoEn && c.estado !== 'Inactivo' && (!zonaUso || c.zona === zonaUso)).forEach((c) => {
      estado.productos.forEach((p) => { const u = estado.estadosUso[c.id]?.[p.id] ?? 'No codificado'; if (u !== 'En uso') filas.push({ id: `${c.id}|${p.id}`, clienteId: c.id, productoId: p.id, uso: u, zona: c.zona }); });
    });
    return filas;
  }, [estado.clientes, estado.productos, estado.estadosUso, zonaUso]);

  const exportar = (nombre, filas) => { descargarExcel([{ nombre, filas }], `reporte-${nombre.toLowerCase().replace(/\s+/g, '-')}-${hoy}`); auditar('Exportación', `Reporte: ${nombre}`); mostrarToast.exito('Reporte descargado'); };
  const periodo = (
    <div className="form-grid"><CampoTexto etiqueta="Desde" tipo="date" valor={desde} onChange={setDesde} /><CampoTexto etiqueta="Hasta" tipo="date" valor={hasta} max={hoy} onChange={setHasta} /></div>
  );
  const leyenda = tot.sinValor > 0 ? <div className="leyenda">Hay {tot.sinValor} venta(s) «sin valor» en el período: no suman al valor total.</div> : null;

  if (!enLinea) {
    return (<>
      <div className="page-head"><div><h2>Reportes</h2></div></div>
      <div className="card"><p style={{ display: 'flex', gap: 8, alignItems: 'center' }}><WifiOff size={18} /> Los reportes por período requieren conexión a internet porque se calculan con todo tu historial. Conéctate e inténtalo de nuevo.</p></div>
    </>);
  }

  return (
    <>
      <div className="page-head"><div><h2>Reportes</h2><div className="subtitle">Período del {desde} al {hasta}</div></div></div>
      <div className="tabs" role="tablist" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
        {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      {tab !== 'Uso de productos' && <div className="card">{periodo}</div>}

      {tab === TABS[0] && (
        <div className="card">
          <div className="kpi-grid">
            <div className="kpi-card"><div className="kpi-label">Ventas del período</div><div className="kpi-value">{formatearMoneda(tot.valor)}</div><div className="kpi-delta">{tot.cantidadVentas} venta(s)</div></div>
            <div className="kpi-card"><div className="kpi-label">Cantidades</div><div className="kpi-value sm">{resumenCantidades(tot, SIGLA_UNIDAD)}</div></div>
          </div>
          <Tabla etiqueta="Ventas por cliente" filas={porCliente} mensajeVacio="No hay ventas en el período." columnas={[
            { clave: 'nombre', titulo: 'Cliente', render: (r) => (r.nombre === 'Anonimizado' ? r.nombre : <Link to={`/clientes/${r.id}`}>{r.nombre}</Link>) },
            { clave: 'valor', titulo: 'Valor', render: (r) => formatearMoneda(r.valor) },
            { clave: 'envases', titulo: 'Cantidades', render: (r) => resumenCantidades(r, SIGLA_UNIDAD) },
            { clave: 'sinValor', titulo: 'Sin valor', render: (r) => r.sinValor || '' },
          ]} />
          {leyenda}
          <Boton tamano="sm" variante="contorno" icono={Download} onClick={() => exportar('Ventas por cliente', porCliente.map((r) => ({ Cliente: r.nombre, Valor: r.valor, Envases: r.envases, 'Ventas sin valor': r.sinValor })))}>Descargar Excel</Boton>
        </div>
      )}

      {tab === TABS[1] && (
        <div className="card">
          <Tabla etiqueta="Ventas por zona y semana" filas={porZonaSemana} mensajeVacio="No hay ventas en el período." columnas={[
            { clave: 'anio', titulo: 'Año' }, { clave: 'semana', titulo: 'Semana' }, { clave: 'zona', titulo: 'Zona' },
            { clave: 'valor', titulo: 'Valor', render: (r) => formatearMoneda(r.valor) },
            { clave: 'envases', titulo: 'Cantidades', render: (r) => resumenCantidades(r, SIGLA_UNIDAD) },
          ]} />
          {leyenda}
          <Boton tamano="sm" variante="contorno" icono={Download} onClick={() => exportar('Ventas por zona y semana', porZonaSemana.map((r) => ({ Año: r.anio, Semana: r.semana, Zona: r.zona, Valor: r.valor, Envases: r.envases })))}>Descargar Excel</Boton>
        </div>
      )}

      {tab === TABS[2] && (
        <div className="card">
          <div className="fld"><label htmlFor="cli-prod">Ver los productos más vendidos de…</label>
            <select id="cli-prod" value={clienteProd} onChange={(e) => setClienteProd(e.target.value)}><option value="">Todos los clientes</option>{estado.clientes.filter((c) => !c.anonimizadoEn).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></div>
          <Tabla etiqueta="Productos más vendidos" filas={masVendidos.map((r) => ({ ...r, id: r.productoId }))} mensajeVacio="No hay ventas en el período." columnas={[
            { clave: 'p', titulo: 'Producto', render: (r) => nombreProducto(r.productoId) }, { clave: 'cantidad', titulo: 'Envases vendidos' }, { clave: 'ventas', titulo: 'Ventas' },
            { clave: 'valor', titulo: 'Valor', render: (r) => formatearMoneda(r.valor) },
          ]} />
          {leyenda}
        </div>
      )}

      {tab === TABS[3] && (
        <div className="card">
          <p className="vc-meta">Clientes activos y nuevos con presentaciones «No codificado» o «Sin uso»: oportunidades de venta. Crea una oportunidad con un clic.</p>
          <div className="fld"><label htmlFor="zona-uso">Zona</label><select id="zona-uso" value={zonaUso} onChange={(e) => setZonaUso(e.target.value)}><option value="">Todas</option>{estado.catalogos.zonas.map((z) => <option key={z}>{z}</option>)}</select></div>
          <Tabla etiqueta="Productos sin uso" filas={sinUso.slice(0, 300)} mensajeVacio="Todos tus clientes usan todos los productos." columnas={[
            { clave: 'c', titulo: 'Cliente', render: (r) => <Link to={`/clientes/${r.clienteId}`}>{nombreCliente(r.clienteId)}</Link> }, { clave: 'zona', titulo: 'Zona' },
            { clave: 'p', titulo: 'Producto', render: (r) => nombreProducto(r.productoId) },
            { clave: 'uso', titulo: 'Estado', render: (r) => <Insignia color={r.uso === 'Sin uso' ? 'amarillo' : 'gris'}>{r.uso}</Insignia> },
            { clave: 'acc', titulo: '', render: (r) => <Boton tamano="sm" variante="contorno" icono={Plus} onClick={() => setOportunidad(r)}>Crear oportunidad</Boton> },
          ]} />
          {sinUso.length > 300 && <div className="leyenda">Se muestran 300 de {sinUso.length}. Filtra por zona para ver el resto.</div>}
        </div>
      )}

      {tab === TABS[4] && (
        <div className="card">
          <p className="vc-meta">Lo que podrías vender (oportunidades abiertas) frente a lo vendido en el período, por cliente y producto. Las oportunidades nunca se cuentan como ventas.</p>
          <Tabla etiqueta="Potencial vs efectivo" filas={potencial.map((r) => ({ ...r, id: `${r.clienteId}|${r.productoId}` }))} mensajeVacio="No hay oportunidades abiertas." columnas={[
            { clave: 'c', titulo: 'Cliente', render: (r) => nombreCliente(r.clienteId) }, { clave: 'p', titulo: 'Producto', render: (r) => nombreProducto(r.productoId) },
            { clave: 'potencial', titulo: 'Potencial (envases)' }, { clave: 'vendido', titulo: 'Vendido (envases)' },
            { clave: 'pct', titulo: 'Avance', render: (r) => `${r.potencial ? Math.min(100, Math.round((r.vendido / r.potencial) * 100)) : 0} %` },
          ]} />
        </div>
      )}

      {tab === TABS[5] && (
        <div className="card">
          <p className="vc-meta">Cuenta las visitas realizadas y las «sin registrar» de cada cliente en el período.</p>
          <Tabla etiqueta="Visitas por cliente" filas={Object.entries(visitas).map(([id, n]) => ({ id, n })).sort((x, y) => y.n - x.n)} mensajeVacio="No hay visitas en el período." columnas={[
            { clave: 'id', titulo: 'Cliente', render: (r) => <Link to={`/clientes/${r.id}`}>{nombreCliente(r.id)}</Link> }, { clave: 'n', titulo: 'Visitas' },
          ]} />
          <Boton tamano="sm" variante="contorno" icono={Download} onClick={() => exportar('Visitas por cliente', Object.entries(visitas).map(([id, n]) => ({ Cliente: nombreCliente(id), Visitas: n })))}>Descargar Excel</Boton>
        </div>
      )}
      {oportunidad && <FormularioOportunidad clienteId={oportunidad.clienteId} productoId={oportunidad.productoId} onCerrar={() => setOportunidad(null)} />}
    </>
  );
}
