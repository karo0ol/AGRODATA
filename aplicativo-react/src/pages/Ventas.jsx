// Ventas: registro y consulta de ventas (M5 · SYS-FR-048 a 052, 061, 079, 113, 147).
//   - «Cerrar venta» registra la venta; se puede editar y anular (no se elimina: queda visible con la marca «anulada»).
//   - Consultar por cliente y por período. Sin conexión solo se consulta el AÑO EN CURSO; años anteriores y períodos libres requieren internet.
//   - Los totales muestran valor, envases y contenido por unidad (sin sumar litros con kilogramos) y la leyenda de ventas «sin valor».
//   - Las ventas hechas sin conexión muestran «pendiente de sincronizar» y la fecha de la última sincronización.

import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Plus, Pencil, Ban } from 'lucide-react';
import { useDatos } from '../hooks/useDatos.js';
import { useConexion } from '../hooks/useConexion.js';
import { useToast } from '../hooks/useToast.js';
import Boton from '../components/ui/Boton.jsx';
import Insignia from '../components/ui/Insignia.jsx';
import Tabla from '../components/ui/Tabla.jsx';
import CampoTexto from '../components/ui/CampoTexto.jsx';
import FormularioVenta from '../components/ventas/FormularioVenta.jsx';
import { totalesVentas, resumenCantidades } from '../dominio/ventas.js';
import { formatearMoneda, SIGLA_UNIDAD } from '../utils/calculos.js';
import { formatearFecha, formatearFechaHora } from '../utils/fechas.js';

export default function Ventas() {
  const { estado, a, hoy } = useDatos();
  const { enLinea, requiereConexion } = useConexion();
  const mostrarToast = useToast();
  const origen = useLocation().state;            // viene de Oportunidades → «Registrar venta»
  const [form, setForm] = useState(origen?.clienteId ? { inicial: origen } : null);
  const [clienteF, setClienteF] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const anioActual = hoy.slice(0, 4);

  const periodoLibre = Boolean(desde || hasta);
  const cliente = (id) => estado.clientes.find((c) => c.id === id);
  const producto = (id) => { const p = estado.productos.find((x) => x.id === id); return p ? `${p.nombre} · ${p.presentacion}` : '—'; };

  const base = estado.ventas.filter((v) => !clienteF || v.clienteId === clienteF);
  // SYS-FR-050 y 052: sin conexión, solo este año y sin períodos libres
  const sinAnteriores = !enLinea ? base.filter((v) => v.fecha.startsWith(`${anioActual}-`)) : base;
  const filas = sinAnteriores.filter((v) => (!desde || v.fecha >= desde) && (!hasta || v.fecha <= hasta)).sort((x, y) => y.fecha.localeCompare(x.fecha));
  const ocultas = base.length - sinAnteriores.length;
  const totales = totalesVentas(filas);

  const cambiarPeriodo = (setter) => (v) => { if (!requiereConexion('Consultar por período')) return; setter(v); };
  const anular = (v) => {
    if (!window.confirm('¿Anular esta venta? No se elimina: queda en el historial con la marca «anulada» y deja de contar en reportes y totales.')) return;
    a.anularVenta({ id: v.id }); mostrarToast('Venta anulada');
  };

  return (
    <>
      <div className="page-head"><div><h2>Ventas</h2><div className="subtitle">{filas.length} venta(s){estado.ultimaSincronizacion ? ` · última sincronización ${formatearFechaHora(estado.ultimaSincronizacion)}` : ''}</div></div><Boton icono={Plus} onClick={() => setForm({ inicial: {} })}>Registrar venta</Boton></div>

      {!enLinea && <div className="banner-warn" role="status">Sin conexión: solo se consultan las ventas de {anioActual}.{ocultas > 0 ? ` Hay ${ocultas} de años anteriores que verás al conectarte.` : ''} La consulta por período requiere internet.</div>}

      <div className="toolbar"><div className="toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
        <select aria-label="Cliente" value={clienteF} onChange={(e) => setClienteF(e.target.value)}><option value="">Cliente: todos</option>
          {estado.clientes.filter((c) => !c.anonimizadoEn).sort((x, y) => x.nombre.localeCompare(y.nombre, 'es')).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select>
        <CampoTexto etiqueta="Desde" tipo="date" valor={desde} onChange={cambiarPeriodo(setDesde)} />
        <CampoTexto etiqueta="Hasta" tipo="date" valor={hasta} onChange={cambiarPeriodo(setHasta)} />
        {periodoLibre && <Boton tamano="sm" variante="contorno" onClick={() => { setDesde(''); setHasta(''); }}>Quitar período</Boton>}
      </div></div>

      <div className="card">
        <Tabla etiqueta="Ventas" filas={filas} mensajeVacio="No hay ventas con esos filtros." columnas={[
          { clave: 'fecha', titulo: 'Fecha', render: (v) => <span className={v.anuladaEn ? 'fila-anulada' : ''}>{formatearFecha(v.fecha)} <span className="vc-meta">sem. {v.semana}</span></span> },
          { clave: 'clienteId', titulo: 'Cliente', render: (v) => (cliente(v.clienteId)?.anonimizadoEn ? 'Anonimizado' : <Link to={`/clientes/${v.clienteId}`}>{cliente(v.clienteId)?.nombre}</Link>) },
          { clave: 'productoId', titulo: 'Producto', render: (v) => producto(v.productoId) },
          { clave: 'cantidad', titulo: 'Cantidad', render: (v) => <>{v.cantidad} envases{v.contenido ? <div className="vc-meta">{(v.cantidad * v.contenido).toLocaleString('es-CO')} {SIGLA_UNIDAD[v.unidad]}</div> : null}</> },
          { clave: 'valorTotal', titulo: 'Valor', render: (v) => v.anuladaEn ? <Insignia color="gris">anulada {formatearFecha(v.anuladaEn)}</Insignia> : v.valorTotal == null ? <Insignia color="amarillo">sin valor</Insignia> : formatearMoneda(v.valorTotal) },
          { clave: 'sync', titulo: '', render: (v) => v.pendienteSync ? <Insignia color="amarillo">pendiente de sincronizar</Insignia> : null },
          { clave: 'acc', titulo: '', render: (v) => !v.anuladaEn && (
            <span style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="icon-btn" aria-label="Editar venta" onClick={() => setForm({ venta: v })}><Pencil size={15} /></button>
              <button type="button" className="icon-btn" aria-label="Anular venta" onClick={() => anular(v)}><Ban size={15} /></button></span>) },
        ]} />
        <div className="tabla-totales"><span>Total: {formatearMoneda(totales.valor)}</span><span>{resumenCantidades(totales, SIGLA_UNIDAD)}</span></div>
        {totales.sinValor > 0 && <div className="leyenda">El total no incluye {totales.sinValor} venta(s) «sin valor» (la presentación no tenía precio). Las anuladas tampoco se cuentan.</div>}
      </div>
      {form && <FormularioVenta venta={form.venta} inicial={form.inicial} onCerrar={() => setForm(null)} />}
    </>
  );
}
