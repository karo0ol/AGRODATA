// FiltrosClientes: filtros de la lista de clientes (M2 · SYS-FR-013): nombre/finca/NIT, zona, grupo,
// tipo de cliente, tipo de persona y estado.
import { Search } from 'lucide-react';
import { TIPOS_CLIENTE, TIPOS_PERSONA, ESTADOS_CLIENTE } from '../../data/catalogos.js';

export default function FiltrosClientes({ filtros, onCambiar, zonas, grupos }) {
  const sel = (campo, etiqueta, opciones) => (
    <select aria-label={etiqueta} value={filtros[campo]} onChange={(e) => onCambiar({ ...filtros, [campo]: e.target.value })}>
      <option value="">{etiqueta}: todos</option>
      {opciones.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
  return (
    <div className="toolbar" role="search">
      <div className="toolbar-left" style={{ flexWrap: 'wrap', gap: 8 }}>
        <div className="search-wrap">
          <Search size={15} aria-hidden="true" />
          <input aria-label="Buscar por finca, nombre o NIT" placeholder="Buscar por finca, nombre o NIT…" value={filtros.texto} onChange={(e) => onCambiar({ ...filtros, texto: e.target.value })} />
        </div>
        {sel('zona', 'Zona', zonas)}
        {sel('grupo', 'Grupo', grupos)}
        {sel('tipoCliente', 'Tipo', TIPOS_CLIENTE)}
        {sel('tipoPersona', 'Persona', TIPOS_PERSONA)}
        {sel('estado', 'Estado', ESTADOS_CLIENTE)}
      </div>
    </div>
  );
}
