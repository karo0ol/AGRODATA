// Compromisos: lo prometido a los clientes (M4 · SYS-FR-038 a 042, 149).
// Seis tipos; el producto es obligatorio solo en muestra y promoción. Estados: pendiente, cumplido e incumplido.
// Cumplimiento % = cumplidos ÷ (cumplidos + incumplidos): los pendientes no cuentan y los incumplidos se conservan.
// Un compromiso solo con semana aparece en la agenda desde el primer día de esa semana.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil } from 'lucide-react';
import { useDatos } from '../hooks/useDatos.js';
import { useToast } from '../hooks/useToast.js';
import Boton from '../components/ui/Boton.jsx';
import Tabla from '../components/ui/Tabla.jsx';
import FormularioCompromiso from '../components/compromisos/FormularioCompromiso.jsx';
import ResumenCumplimiento from '../components/compromisos/ResumenCumplimiento.jsx';
import { ESTADOS_COMPROMISO, TIPOS_COMPROMISO } from '../data/catalogos.js';
import { formatearFecha } from '../utils/fechas.js';
import { fechaInicioCompromiso } from '../dominio/compromisos.js';

export default function Compromisos() {
  const { estado, a } = useDatos();
  const mostrarToast = useToast();
  const [filtroEstado, setFiltroEstado] = useState('Pendiente');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [form, setForm] = useState(null);
  const cliente = (id) => estado.clientes.find((c) => c.id === id);
  const producto = (id) => { const p = estado.productos.find((x) => x.id === id); return p ? `${p.nombre} · ${p.presentacion}` : ''; };
  const filas = estado.compromisos.filter((k) => (!filtroEstado || k.estado === filtroEstado) && (!filtroTipo || k.tipo === filtroTipo))
    .sort((x, y) => (fechaInicioCompromiso(x) ?? '').localeCompare(fechaInicioCompromiso(y) ?? ''));

  return (
    <>
      <div className="page-head"><div><h2>Compromisos</h2><div className="subtitle">Lo que prometiste a tus clientes</div></div><Boton icono={Plus} onClick={() => setForm({})}>Nuevo compromiso</Boton></div>
      <div className="kpi-grid"><ResumenCumplimiento compromisos={estado.compromisos} titulo="Cumplimiento general" /></div>
      <div className="toolbar"><div className="toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
        <select aria-label="Estado" value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}><option value="">Estado: todos</option>{ESTADOS_COMPROMISO.map((s) => <option key={s}>{s}</option>)}</select>
        <select aria-label="Tipo" value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)}><option value="">Tipo: todos</option>{TIPOS_COMPROMISO.map((s) => <option key={s}>{s}</option>)}</select>
      </div></div>
      <div className="card">
        <Tabla etiqueta="Compromisos" filas={filas} mensajeVacio="No hay compromisos con esos filtros." columnas={[
          { clave: 'clienteId', titulo: 'Cliente', render: (k) => (cliente(k.clienteId)?.anonimizadoEn ? 'Cliente anonimizado' : <Link to={`/clientes/${k.clienteId}`}>{cliente(k.clienteId)?.nombre}</Link>) },
          { clave: 'tipo', titulo: 'Tipo', render: (k) => <><strong>{k.tipo}</strong>{k.productoId && <div className="vc-meta">{producto(k.productoId)}</div>}</> },
          { clave: 'descripcion', titulo: 'Descripción', render: (k) => k.descripcion || <span className="vc-meta">(texto eliminado)</span> },
          { clave: 'fecha', titulo: 'Para', render: (k) => (k.fecha ? formatearFecha(k.fecha) : `Semana ${k.semana} de ${k.anio}`) },
          { clave: 'estado', titulo: 'Estado', render: (k) => (
            <select aria-label="Estado del compromiso" value={k.estado} onChange={(e) => { a.cambiarEstadoCompromiso({ id: k.id, estado: e.target.value }); mostrarToast.exito(`Compromiso ${e.target.value.toLowerCase()}`); }}>{ESTADOS_COMPROMISO.map((s) => <option key={s}>{s}</option>)}</select>) },
          { clave: 'acc', titulo: '', render: (k) => <button type="button" className="icon-btn" aria-label="Editar compromiso" onClick={() => setForm({ compromiso: k })}><Pencil size={15} /></button> },
        ]} />
      </div>
      {form && <FormularioCompromiso compromiso={form.compromiso} onCerrar={() => setForm(null)} />}
    </>
  );
}
