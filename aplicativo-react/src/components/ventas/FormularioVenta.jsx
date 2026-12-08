// FormularioVenta: registrar o editar una venta (M5 · SYS-FR-048 a 051, 113, 147).
// La venta se registra con «Cerrar venta» (SYS-FR-051): la fecha no puede ser futura, la cantidad se digita en ENVASES y el
// valor = cantidad × precio de la presentación (si no tiene precio queda «sin valor»).
// Efectos: el cliente pasa a «activo» y el producto a «en uso», avisando al RTC. El botón se bloquea mientras guarda para no duplicar.
//
// PROPS: venta (para editar), inicial { clienteId, productoId, cantidad, oportunidadId }, onCerrar

import { useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Boton from '../ui/Boton.jsx';
import CampoTexto from '../ui/CampoTexto.jsx';
import CampoSelect from '../ui/CampoSelect.jsx';
import { useDatos } from '../../hooks/useDatos.js';
import { useToast } from '../../hooks/useToast.js';
import { useGuardando } from '../../hooks/useGuardando.js';
import { useAuditoria } from '../../hooks/useAuditoria.js';
import { calcularValor, formatearMoneda, SIGLA_UNIDAD } from '../../utils/calculos.js';

export default function FormularioVenta({ venta = null, inicial = {}, onCerrar }) {
  const { estado, a, hoy } = useDatos();
  const mostrarToast = useToast();
  const auditar = useAuditoria();
  const [guardando, protegido] = useGuardando();
  const editando = Boolean(venta);
  const [clienteId, setClienteId] = useState(venta?.clienteId ?? inicial.clienteId ?? '');
  const [productoId, setProductoId] = useState(venta?.productoId ?? inicial.productoId ?? '');
  const [cantidad, setCantidad] = useState(venta?.cantidad ?? inicial.cantidad ?? '');
  const [fecha, setFecha] = useState(venta?.fecha ?? hoy);
  const [error, setError] = useState('');

  const producto = estado.productos.find((p) => p.id === productoId);
  const cliente = estado.clientes.find((c) => c.id === clienteId);
  // En edición, si no cambia el producto se usa el precio GUARDADO en la venta; si cambia, el precio actual del nuevo producto
  const precio = editando && productoId === venta.productoId ? venta.precioUnitario : producto?.precio ?? null;
  const valor = calcularValor(cantidad, precio);
  const usoActual = estado.estadosUso[clienteId]?.[productoId];

  const guardar = protegido((e) => {
    e.preventDefault();
    const r = editando ? a.editarVenta({ id: venta.id, fecha, productoId, cantidad }) : a.registrarVenta({ clienteId, productoId, cantidad, fecha, oportunidadId: inicial.oportunidadId ?? null });
    if (!r.ok) { setError(r.error); return; }
    if (!editando) auditar('Cierre de venta', 'Venta cerrada');
    mostrarToast.exito(editando ? 'Venta actualizada' : 'Venta cerrada');
    onCerrar();
  });

  return (
    <Modal titulo={editando ? 'Editar venta' : 'Registrar venta'} onCerrar={onCerrar} tamano="md">
      <form onSubmit={guardar} noValidate>
        {error && <div className="form-error" role="alert">{error}</div>}
        {!editando && <CampoSelect etiqueta="Cliente" valor={clienteId} onChange={(v) => { setClienteId(v); setError(''); }} requerido opciones={estado.clientes.filter((c) => !c.anonimizadoEn).sort((x, y) => x.nombre.localeCompare(y.nombre, 'es')).map((c) => ({ valor: c.id, texto: c.nombre }))} />}
        <CampoSelect etiqueta="Producto y presentación" valor={productoId} onChange={(v) => { setProductoId(v); setError(''); }} requerido opciones={estado.productos.map((p) => ({ valor: p.id, texto: `${p.nombre} · ${p.presentacion}` }))} />
        <div className="form-grid">
          <CampoTexto etiqueta="Cantidad (envases)" tipo="number" min={1} step="any" valor={cantidad} onChange={(v) => { setCantidad(v); setError(''); }} requerido />
          <CampoTexto etiqueta="Fecha de la venta" tipo="date" max={hoy} valor={fecha} onChange={setFecha} requerido />
        </div>
        {producto && (
          <div className="banner-info" role="status">
            {precio != null ? <>Precio: {formatearMoneda(precio)} por envase{valor != null && cantidad > 0 ? <> · Valor total: <strong>{formatearMoneda(valor)}</strong></> : null}</> : <>Esta presentación <strong>no tiene precio</strong>: la venta quedará «sin valor» hasta que lo digites en el Catálogo.</>}
            {cantidad > 0 && producto.contenido ? <> · Contenido: {(Number(cantidad) * producto.contenido).toLocaleString('es-CO')} {SIGLA_UNIDAD[producto.unidad]}</> : null}
          </div>
        )}
        {!editando && cliente?.estado === 'Inactivo' && <div className="banner-warn">Este cliente está inactivo: al registrar la venta pasará a «Activo».</div>}
        {!editando && producto && usoActual && usoActual !== 'En uso' && <div className="banner-warn">Este producto está «{usoActual}» para el cliente: pasará a «En uso».</div>}
        <div className="form-actions"><Boton variante="contorno" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" cargando={guardando}>{editando ? 'Guardar cambios' : 'Cerrar venta'}</Boton></div>
      </form>
    </Modal>
  );
}
