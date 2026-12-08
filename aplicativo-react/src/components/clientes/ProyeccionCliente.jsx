// ProyeccionCliente: compras proyectadas del cliente (M6 · SYS-FR-053, 138, 162).
// Una por cliente, producto, año y mes, con cantidad en envases. Cada una genera dos recordatorios:
// 7 días antes del mes y el primer día del mes. Las del año en curso alimentan el pronóstico de los clientes «por meses».
import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import Boton from '../ui/Boton.jsx';
import Modal from '../ui/Modal.jsx';
import CampoSelect from '../ui/CampoSelect.jsx';
import CampoTexto from '../ui/CampoTexto.jsx';
import Tabla from '../ui/Tabla.jsx';
import { useDatos } from '../../hooks/useDatos.js';
import { useToast } from '../../hooks/useToast.js';
import { useGuardando } from '../../hooks/useGuardando.js';
import { nombreMesDeNumero } from '../../utils/fechas.js';

export function FormularioCompraProyectada({ clienteId, compra = null, onCerrar }) {
  const { estado, a, hoy } = useDatos();
  const mostrarToast = useToast();
  const [guardando, protegido] = useGuardando();
  const anioHoy = Number(hoy.slice(0, 4));
  const [productoId, setProductoId] = useState(compra?.productoId ?? '');
  const [anio, setAnio] = useState(String(compra?.anio ?? anioHoy));
  const [mes, setMes] = useState(String(compra?.mes ?? Number(hoy.slice(5, 7))));
  const [cantidad, setCantidad] = useState(compra?.cantidad ?? '');
  const [error, setError] = useState('');
  const guardar = protegido((e) => {
    e.preventDefault();
    const r = a.guardarCompraProyectada({ id: compra?.id, clienteId, productoId, anio, mes, cantidad });
    if (!r.ok) { setError(r.error); return; }
    mostrarToast.exito('Compra proyectada guardada'); onCerrar();
  });
  return (
    <Modal titulo={compra ? 'Editar compra proyectada' : 'Nueva compra proyectada'} onCerrar={onCerrar} tamano="sm">
      <form onSubmit={guardar} noValidate>
        {error && <div className="form-error" role="alert">{error}</div>}
        <CampoSelect etiqueta="Producto" valor={productoId} onChange={setProductoId} requerido opciones={estado.productos.map((p) => ({ valor: p.id, texto: `${p.nombre} · ${p.presentacion}` }))} />
        <div className="form-grid">
          <CampoSelect etiqueta="Mes" valor={mes} onChange={setMes} placeholder={null} opciones={Array.from({ length: 12 }, (_, i) => ({ valor: String(i + 1), texto: nombreMesDeNumero(i + 1) }))} />
          <CampoSelect etiqueta="Año" valor={anio} onChange={setAnio} placeholder={null} opciones={[String(anioHoy), String(anioHoy + 1)]} />
        </div>
        <CampoTexto etiqueta="Cantidad proyectada (envases)" tipo="number" min={1} valor={cantidad} onChange={setCantidad} requerido />
        <div className="form-actions"><Boton variante="contorno" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" cargando={guardando}>Guardar</Boton></div>
      </form>
    </Modal>
  );
}

export default function ProyeccionCliente({ cliente }) {
  const { estado, a } = useDatos();
  const mostrarToast = useToast();
  const [form, setForm] = useState(null);
  const filas = estado.comprasProyectadas.filter((p) => p.clienteId === cliente.id).sort((x, y) => (x.anio * 12 + x.mes) - (y.anio * 12 + y.mes));
  const producto = (id) => { const p = estado.productos.find((x) => x.id === id); return p ? `${p.nombre} · ${p.presentacion}` : '—'; };
  return (
    <>
      <div className="toolbar"><div className="toolbar-left"><span className="vc-meta">Cada compra proyectada genera recordatorios 7 días antes del mes y el primer día del mes.</span></div>
        <Boton icono={Plus} tamano="sm" onClick={() => setForm({})}>Agregar</Boton></div>
      <Tabla etiqueta="Compras proyectadas" filas={filas} mensajeVacio="Este cliente no tiene compras proyectadas." columnas={[
        { clave: 'mes', titulo: 'Mes', render: (p) => `${nombreMesDeNumero(p.mes)} ${p.anio}` },
        { clave: 'productoId', titulo: 'Producto', render: (p) => producto(p.productoId) },
        { clave: 'cantidad', titulo: 'Cantidad (envases)' },
        { clave: 'acc', titulo: '', render: (p) => (<span style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="icon-btn" aria-label="Editar" onClick={() => setForm({ compra: p })}><Pencil size={15} /></button>
          <button type="button" className="icon-btn" aria-label="Eliminar" onClick={() => { a.eliminarCompraProyectada({ id: p.id }); mostrarToast('Compra proyectada eliminada'); }}><Trash2 size={15} /></button></span>) },
      ]} />
      {form && <FormularioCompraProyectada clienteId={cliente.id} compra={form.compra} onCerrar={() => setForm(null)} />}
    </>
  );
}
