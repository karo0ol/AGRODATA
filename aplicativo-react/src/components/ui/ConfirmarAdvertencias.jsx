// ConfirmarAdvertencias: ventana que lista advertencias que el RTC puede CONFIRMAR para continuar
// (SYS-FR-106, 107, 108 y 142). «Cancelar» no guarda nada.
import Modal from './Modal.jsx';
import Boton from './Boton.jsx';
import { TriangleAlert } from 'lucide-react';

export default function ConfirmarAdvertencias({ advertencias, onConfirmar, onCancelar, textoConfirmar = 'Guardar de todos modos' }) {
  return (
    <Modal titulo="Revisa antes de guardar" onCerrar={onCancelar} tamano="sm">
      <ul className="lista-advertencias">
        {advertencias.map((a) => <li key={a}><TriangleAlert size={15} aria-hidden="true" /> {a}</li>)}
      </ul>
      <div className="form-actions">
        <Boton variante="contorno" onClick={onCancelar}>Cancelar</Boton>
        <Boton onClick={onConfirmar}>{textoConfirmar}</Boton>
      </div>
    </Modal>
  );
}
