// Oportunidades: cantidad POTENCIAL de venta por cliente y producto (M4 · SYS-FR-034 a 037, 043, 149).
// Estados: Abierta · Convertida en venta · En pausa · Sin intención de compra por ahora. No hay embudo de etapas.
// Marcar una oportunidad como «convertida en venta» NO crea una venta: la venta se registra aparte en Ventas (SYS-FR-036).
// Las oportunidades no suman como ventas en ningún reporte (SYS-FR-043).

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, ShoppingCart } from 'lucide-react';
import { useDatos } from '../hooks/useDatos.js';
import { useToast } from '../hooks/useToast.js';
import Boton from '../components/ui/Boton.jsx';
import Insignia from '../components/ui/Insignia.jsx';
import Tabla from '../components/ui/Tabla.jsx';
import FormularioOportunidad from '../components/oportunidades/FormularioOportunidad.jsx';
import { ESTADOS_OPORTUNIDAD } from '../data/catalogos.js';
import { formatearFecha } from '../utils/fechas.js';

const COLOR = { Abierta: 'verde', 'Convertida en venta': 'morado', 'En pausa': 'amarillo', 'Sin intención de compra por ahora': 'gris' };

export default function Oportunidades() {
  const { estado, a } = useDatos();
  const mostrarToast = useToast();
  const [filtro, setFiltro] = useState('Abierta');
  const [form, setForm] = useState(null);
  const cliente = (id) => estado.clientes.find((c) => c.id === id);
  const producto = (id) => { const p = estado.productos.find((x) => x.id === id); return p ? `${p.nombre} · ${p.presentacion}` : '—'; };

  const filas = estado.oportunidades.filter((o) => !cliente(o.clienteId)?.anonimizadoEn || true).filter((o) => !filtro || o.estado === filtro).sort((x, y) => y.fecha.localeCompare(x.fecha));
  const abiertas = estado.oportunidades.filter((o) => o.estado === 'Abierta');
  const potencial = abiertas.reduce((s, o) => s + Number(o.cantidad), 0);

  const cambiar = (o, nuevo) => { a.cambiarEstadoOportunidad({ id: o.id, estado: nuevo }); mostrarToast.exito(`Oportunidad: ${nuevo}`); };

  return (
    <>
      <div className="page-head"><div><h2>Oportunidades</h2><div className="subtitle">{abiertas.length} abierta(s) · {potencial.toLocaleString('es-CO')} envases potenciales</div></div><Boton icono={Plus} onClick={() => setForm({})}>Nueva oportunidad</Boton></div>
      <div className="banner-info">Una oportunidad es lo que podrías vender, no lo vendido. Al marcarla «convertida en venta» no se crea ninguna venta: regístrala aparte en <Link to="/ventas">Ventas</Link>.</div>
      <div className="toolbar"><div className="toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
        {['', ...ESTADOS_OPORTUNIDAD].map((e) => <button key={e || 'todas'} type="button" className="chip-sel" aria-pressed={filtro === e} onClick={() => setFiltro(e)}>{e || 'Todas'}</button>)}
      </div></div>
      <div className="card">
        <Tabla etiqueta="Oportunidades" filas={filas} mensajeVacio="No hay oportunidades con ese estado." columnas={[
          { clave: 'clienteId', titulo: 'Cliente', render: (o) => (cliente(o.clienteId)?.anonimizadoEn ? 'Cliente anonimizado' : <Link to={`/clientes/${o.clienteId}`}>{cliente(o.clienteId)?.nombre}</Link>) },
          { clave: 'productoId', titulo: 'Producto', render: (o) => producto(o.productoId) },
          { clave: 'cantidad', titulo: 'Cantidad potencial (envases)' },
          { clave: 'fecha', titulo: 'Creada', render: (o) => formatearFecha(o.fecha) },
          { clave: 'estado', titulo: 'Estado', render: (o) => (
            <select aria-label="Estado de la oportunidad" value={o.estado} onChange={(e) => cambiar(o, e.target.value)}>{ESTADOS_OPORTUNIDAD.map((s) => <option key={s}>{s}</option>)}</select>) },
          { clave: 'acc', titulo: '', render: (o) => (
            <span style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="icon-btn" aria-label="Editar oportunidad" onClick={() => setForm({ oportunidad: o })}><Pencil size={15} /></button>
              {o.estado === 'Convertida en venta' && <Link className="btn btn-outline btn-sm" to="/ventas" state={{ clienteId: o.clienteId, productoId: o.productoId, cantidad: o.cantidad, oportunidadId: o.id }}><ShoppingCart size={13} /> Registrar venta</Link>}
            </span>) },
        ]} />
        <div className="leyenda">Estado actual: <Insignia color={COLOR[filtro] ?? 'gris'}>{filtro || 'Todas'}</Insignia></div>
      </div>
      {form && <FormularioOportunidad oportunidad={form.oportunidad} onCerrar={() => setForm(null)} />}
    </>
  );
}
