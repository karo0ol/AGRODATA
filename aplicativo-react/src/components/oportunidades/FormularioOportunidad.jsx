// FormularioOportunidad: crear o editar una oportunidad (M4 · SYS-FR-034, 149).
// La oportunidad es la cantidad POTENCIAL en envases de un producto para un cliente; se puede crear con el producto
// en cualquier estado de uso. Siempre nace «Abierta». NO es una venta (SYS-FR-043).
import { useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Boton from '../ui/Boton.jsx';
import CampoSelect from '../ui/CampoSelect.jsx';
import CampoTexto from '../ui/CampoTexto.jsx';
import { useDatos } from '../../hooks/useDatos.js';
import { useToast } from '../../hooks/useToast.js';
import { useGuardando } from '../../hooks/useGuardando.js';

export default function FormularioOportunidad({ oportunidad = null, clienteId = '', productoId = '', onCerrar }) {
  const { estado, a } = useDatos();
  const mostrarToast = useToast();
  const [guardando, protegido] = useGuardando();
  const editando = Boolean(oportunidad);
  const [cliente, setCliente] = useState(oportunidad?.clienteId ?? clienteId);
  const [producto, setProducto] = useState(oportunidad?.productoId ?? productoId);
  const [cantidad, setCantidad] = useState(oportunidad?.cantidad ?? '');
  const [error, setError] = useState('');
  const guardar = protegido((e) => {
    e.preventDefault();
    const r = editando ? a.editarOportunidad({ id: oportunidad.id, productoId: producto, cantidad }) : a.crearOportunidad({ clienteId: cliente, productoId: producto, cantidad });
    if (!r.ok) { setError(r.error); return; }
    mostrarToast.exito(editando ? 'Oportunidad actualizada' : 'Oportunidad creada'); onCerrar();
  });
  return (
    <Modal titulo={editando ? 'Editar oportunidad' : 'Nueva oportunidad'} onCerrar={onCerrar} tamano="sm">
      <form onSubmit={guardar} noValidate>
        {error && <div className="form-error" role="alert">{error}</div>}
        {!clienteId && !editando && <CampoSelect etiqueta="Cliente" valor={cliente} onChange={setCliente} requerido opciones={estado.clientes.filter((c) => !c.anonimizadoEn).map((c) => ({ valor: c.id, texto: c.nombre }))} />}
        <CampoSelect etiqueta="Producto" valor={producto} onChange={setProducto} requerido opciones={estado.productos.map((p) => ({ valor: p.id, texto: `${p.nombre} · ${p.presentacion}` }))} />
        <CampoTexto etiqueta="Cantidad potencial (envases)" tipo="number" min={1} valor={cantidad} onChange={setCantidad} requerido />
        <div className="form-actions"><Boton variante="contorno" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" cargando={guardando}>{editando ? 'Guardar cambios' : 'Crear oportunidad'}</Boton></div>
      </form>
    </Modal>
  );
}
