// SelectConAgregar: lista desplegable con la opción «+ Agregar» para crear un valor nuevo una sola vez
// (SYS-FR-009): zona, unidad de negocio, grupo, tipo de cultivo, tipo de documento… No acepta texto libre en el campo.
//
// PROPS: etiqueta, valor, opciones (textos), onChange(valor), onAgregar(nombre) → { ok, error?, dato? }
//        requerido, error, ayuda, placeholder, disabled, multiple (chips) no soportado (usa CampoSelect).

import { useId, useState } from 'react';
import { Plus } from 'lucide-react';
import Boton from './Boton.jsx';

export default function SelectConAgregar({ etiqueta, valor, opciones, onChange, onAgregar, requerido = false, error = '', ayuda = '', placeholder = 'Selecciona…', disabled = false }) {
  const id = useId();
  const [agregando, setAgregando] = useState(false);
  const [nombre, setNombre] = useState('');
  const [errorAgregar, setErrorAgregar] = useState('');

  const guardar = () => {
    const r = onAgregar(nombre);
    if (!r.ok) { setErrorAgregar(r.error); return; }
    onChange(r.dato ?? nombre.trim());
    setNombre(''); setErrorAgregar(''); setAgregando(false);
  };

  return (
    <div className="fld">
      <label htmlFor={id}>{etiqueta}{requerido ? ' *' : ''}</label>
      <div style={{ display: 'flex', gap: 8 }}>
        <select id={id} value={valor} onChange={(e) => onChange(e.target.value)} disabled={disabled} aria-invalid={error ? true : undefined} style={{ flex: 1 }}>
          <option value="">{placeholder}</option>
          {opciones.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <Boton variante="contorno" tamano="sm" icono={Plus} onClick={() => setAgregando(!agregando)} disabled={disabled} aria-label={`Agregar ${etiqueta.toLowerCase()} nueva`}>Agregar</Boton>
      </div>
      {agregando && (
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre nuevo" aria-label={`Nombre de la ${etiqueta.toLowerCase()} nueva`}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); guardar(); } }} style={{ flex: 1 }} />
          <Boton tamano="sm" onClick={guardar}>Guardar</Boton>
        </div>
      )}
      {(errorAgregar || error || ayuda) && (
        <small role={error || errorAgregar ? 'alert' : undefined} style={{ display: 'block', marginTop: 4, fontSize: 12, color: error || errorAgregar ? 'var(--rojo)' : 'var(--gris-texto)' }}>{errorAgregar || error || ayuda}</small>
      )}
    </div>
  );
}
