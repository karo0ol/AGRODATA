// FormularioCompromiso: crear o editar un compromiso de un cliente (M4 · SYS-FR-038, 039, 149).
// PROPS: compromiso (para editar), clienteId (fijo, opcional), onCerrar
import { useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Boton from '../ui/Boton.jsx';
import CampoSelect from '../ui/CampoSelect.jsx';
import CamposCompromiso, { compromisoVacio, datosDeCompromiso } from './CamposCompromiso.jsx';
import { useDatos } from '../../hooks/useDatos.js';
import { useToast } from '../../hooks/useToast.js';
import { useGuardando } from '../../hooks/useGuardando.js';

export default function FormularioCompromiso({ compromiso = null, clienteId = '', onCerrar }) {
  const { estado, a, hoy } = useDatos();
  const mostrarToast = useToast();
  const [guardando, protegido] = useGuardando();
  const editando = Boolean(compromiso);
  const [cliente, setCliente] = useState(compromiso?.clienteId ?? clienteId);
  const [valor, setValor] = useState(compromiso
    ? { ...compromisoVacio(hoy), tipo: compromiso.tipo, productoId: compromiso.productoId ?? '', descripcion: compromiso.descripcion, observaciones: compromiso.observaciones,
        modoFecha: compromiso.fecha ? 'fecha' : 'semana', fecha: compromiso.fecha ?? '', semana: compromiso.semana ?? '', anio: compromiso.anio ?? Number(hoy.slice(0, 4)) }
    : compromisoVacio(hoy));
  const [error, setError] = useState('');

  const guardar = protegido((e) => {
    e.preventDefault();
    const datos = datosDeCompromiso(valor);
    const r = editando ? a.editarCompromiso({ id: compromiso.id, ...datos }) : a.crearCompromiso({ clienteId: cliente, ...datos });
    if (!r.ok) { setError(r.error); return; }
    mostrarToast.exito(editando ? 'Compromiso actualizado' : 'Compromiso creado');
    onCerrar();
  });

  const clientes = estado.clientes.filter((c) => !c.anonimizadoEn).sort((x, y) => x.nombre.localeCompare(y.nombre, 'es'));
  return (
    <Modal titulo={editando ? 'Editar compromiso' : 'Nuevo compromiso'} onCerrar={onCerrar} tamano="md">
      <form onSubmit={guardar} noValidate>
        {error && <div className="form-error" role="alert">{error}</div>}
        {!clienteId && !editando && <CampoSelect etiqueta="Cliente" valor={cliente} onChange={setCliente} requerido opciones={clientes.map((c) => ({ valor: c.id, texto: c.nombre }))} />}
        <CamposCompromiso valor={valor} onChange={(v) => { setValor(v); setError(''); }} productos={estado.productos} hoy={hoy} conSeguimiento={!editando} />
        <div className="form-actions">
          <Boton variante="contorno" onClick={onCerrar}>Cancelar</Boton>
          <Boton type="submit" cargando={guardando}>{editando ? 'Guardar cambios' : 'Crear compromiso'}</Boton>
        </div>
      </form>
    </Modal>
  );
}
