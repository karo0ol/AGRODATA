// Catálogo: productos y presentaciones con su contenido, unidad de medida y precio (M5 · SYS-FR-044 a 047, 074, 097, 160).
//   - Cada fila es una PRESENTACIÓN (ej. «Botella 1 L»). Un producto nuevo entra con estado de uso «No codificado» en todos los clientes.
//   - La unidad de medida es litro, kilogramo o metro (inicial según la regla del RTC) y se puede cambiar.
//   - El precio se puede digitar también SIN conexión. Si había ventas «sin valor» de esa presentación, se ofrece valorarlas.
//   - Los precios de ventas anteriores no cambian al cambiar el precio.

import { useState } from 'react';
import { Plus, Save } from 'lucide-react';
import { useDatos } from '../hooks/useDatos.js';
import { useToast } from '../hooks/useToast.js';
import { useGuardando } from '../hooks/useGuardando.js';
import Boton from '../components/ui/Boton.jsx';
import Modal from '../components/ui/Modal.jsx';
import CampoTexto from '../components/ui/CampoTexto.jsx';
import CampoSelect from '../components/ui/CampoSelect.jsx';
import Insignia from '../components/ui/Insignia.jsx';
import EstadoVacio from '../components/ui/EstadoVacio.jsx';
import { UNIDADES_MEDIDA, unidadInicial } from '../data/catalogos.js';
import { formatearMoneda } from '../utils/calculos.js';
import { formatearFechaHora } from '../utils/fechas.js';
import { normalizarTexto } from '../utils/texto.js';
import { Package } from 'lucide-react';

function FormularioProducto({ onCerrar }) {
  const { a } = useDatos();
  const mostrarToast = useToast();
  const [guardando, protegido] = useGuardando();
  const [f, setF] = useState({ nombre: '', referencia: '', presentacion: '', contenido: '', unidad: '', precio: '' });
  const [error, setError] = useState('');
  const set = (k) => (v) => { setF((p) => ({ ...p, [k]: v })); setError(''); };
  const guardar = protegido((e) => {
    e.preventDefault();
    const r = a.agregarProducto({ ...f, unidad: f.unidad || unidadInicial(f.nombre) });
    if (!r.ok) { setError(r.error); return; }
    mostrarToast.exito('Producto agregado. Quedó «No codificado» en todos tus clientes.'); onCerrar();
  });
  return (
    <Modal titulo="Nuevo producto con una presentación" onCerrar={onCerrar} tamano="md">
      <form onSubmit={guardar} noValidate>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-grid">
          <CampoTexto etiqueta="Producto" valor={f.nombre} onChange={set('nombre')} requerido />
          <CampoTexto etiqueta="Referencia (opcional)" valor={f.referencia} onChange={set('referencia')} />
          <CampoTexto etiqueta="Presentación" valor={f.presentacion} onChange={set('presentacion')} requerido placeholder="Botella 1 L" />
          <CampoTexto etiqueta="Contenido de la presentación" tipo="number" min={0} step="any" valor={f.contenido} onChange={set('contenido')} requerido />
          <CampoSelect etiqueta="Unidad de medida" valor={f.unidad || unidadInicial(f.nombre)} onChange={set('unidad')} opciones={UNIDADES_MEDIDA} placeholder={null} ayuda="Optiroll en metros, Power Ca en kilogramos y el resto en litros; puedes cambiarla." />
          <CampoTexto etiqueta="Precio unitario (opcional)" tipo="number" min={0} valor={f.precio} onChange={set('precio')} ayuda="Sin precio, las ventas quedan «sin valor»." />
        </div>
        <div className="form-actions"><Boton variante="contorno" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" cargando={guardando}>Agregar producto</Boton></div>
      </form>
    </Modal>
  );
}

export default function Catalogo() {
  const { estado, a } = useDatos();
  const mostrarToast = useToast();
  const [texto, setTexto] = useState('');
  const [nuevo, setNuevo] = useState(false);
  const [precios, setPrecios] = useState({});

  const lista = estado.productos.filter((p) => !texto || normalizarTexto(`${p.nombre} ${p.referencia} ${p.presentacion}`).includes(normalizarTexto(texto)))
    .sort((x, y) => (x.nombre + x.presentacion).localeCompare(y.nombre + y.presentacion, 'es'));

  const guardarPrecio = (p) => {
    const r = a.cambiarPrecio({ id: p.id, precio: precios[p.id] });
    if (!r.ok) { mostrarToast.error(r.error); return; }
    mostrarToast.exito('Precio guardado');
    setPrecios(({ [p.id]: _x, ...resto }) => resto);
    if (r.dato.ventasSinValor > 0 && window.confirm(`Hay ${r.dato.ventasSinValor} venta(s) «sin valor» de esta presentación. ¿Quieres valorarlas con este precio?`)) {
      a.valorarVentasSinValor({ productoId: p.id }); mostrarToast.exito('Ventas valoradas');
    }
  };

  return (
    <>
      <div className="page-head"><div><h2>Catálogo</h2><div className="subtitle">{estado.productos.length} presentación(es) · los precios se editan también sin conexión</div></div><Boton icono={Plus} onClick={() => setNuevo(true)}>Nuevo producto</Boton></div>
      <div className="toolbar"><div className="toolbar-left"><input aria-label="Buscar producto" placeholder="Buscar por nombre, referencia o presentación…" value={texto} onChange={(e) => setTexto(e.target.value)} /></div></div>
      {lista.length === 0 ? <EstadoVacio icono={Package} titulo="El catálogo está vacío" descripcion="Agrega tus productos o importa tu Excel." /> : (
        <div className="card" style={{ padding: 0 }}><div className="table-wrap"><table>
          <caption className="sr-only">Catálogo de productos</caption>
          <thead><tr><th>Referencia</th><th>Producto</th><th>Presentación</th><th>Contenido</th><th>Unidad</th><th>Precio unitario</th><th>Actualizado</th></tr></thead>
          <tbody>{lista.map((p) => {
            const edit = precios[p.id] !== undefined;
            return (
              <tr key={p.id}>
                <td>{p.referencia}</td><td><strong>{p.nombre}</strong></td><td>{p.presentacion}</td><td>{p.contenido}</td>
                <td><select aria-label={`Unidad de ${p.nombre} ${p.presentacion}`} value={p.unidad} onChange={(e) => { a.cambiarUnidad({ id: p.id, unidad: e.target.value }); mostrarToast.exito('Unidad actualizada'); }}>{UNIDADES_MEDIDA.map((u) => <option key={u}>{u}</option>)}</select></td>
                <td>
                  <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input aria-label={`Precio de ${p.nombre} ${p.presentacion}`} type="number" min={0} style={{ width: 110 }} value={edit ? precios[p.id] : (p.precio ?? '')} placeholder="Sin precio" onChange={(e) => setPrecios({ ...precios, [p.id]: e.target.value })} />
                    {edit && <Boton tamano="sm" icono={Save} onClick={() => guardarPrecio(p)}>Guardar</Boton>}
                    {!edit && p.precio == null && <Insignia color="amarillo">sin precio</Insignia>}
                  </span>
                  {!edit && p.precio != null && <div className="vc-meta">{formatearMoneda(p.precio)}</div>}
                </td>
                <td className="vc-meta">{formatearFechaHora(p.actualizadoEn)}</td>
              </tr>);
          })}</tbody></table></div></div>
      )}
      {nuevo && <FormularioProducto onCerrar={() => setNuevo(false)} />}
    </>
  );
}
