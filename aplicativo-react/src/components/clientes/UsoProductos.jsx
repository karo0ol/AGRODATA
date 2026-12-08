// UsoProductos: estado de uso de CADA presentación del catálogo para este cliente (M2 · SYS-FR-087, 097, 125).
// Estados: No codificado (aún no entra a su sistema) · Sin uso (codificado pero no se usa) · En uso.
// «Aplicar a todas» cambia todas las presentaciones de la finca con una sola acción.
import { useState } from 'react';
import Boton from '../ui/Boton.jsx';
import { useDatos } from '../../hooks/useDatos.js';
import { useToast } from '../../hooks/useToast.js';
import { ESTADOS_USO } from '../../data/catalogos.js';

export default function UsoProductos({ cliente }) {
  const { estado, a } = useDatos();
  const mostrarToast = useToast();
  const [masivo, setMasivo] = useState('');
  const usos = estado.estadosUso[cliente.id] ?? {};
  const resumen = ESTADOS_USO.map((u) => `${estado.productos.filter((p) => (usos[p.id] ?? 'No codificado') === u).length} ${u.toLowerCase()}`).join(' · ');

  if (estado.productos.length === 0) return <p>El catálogo todavía no tiene productos. Agrégalos en Catálogo o importa tu Excel.</p>;
  return (
    <>
      <div className="toolbar" style={{ marginBottom: 10 }}>
        <div className="toolbar-left" style={{ gap: 8, flexWrap: 'wrap' }}>
          <span className="vc-meta">{resumen}</span>
          <select aria-label="Estado para todas las presentaciones" value={masivo} onChange={(e) => setMasivo(e.target.value)}><option value="">Aplicar a todas…</option>{ESTADOS_USO.map((u) => <option key={u}>{u}</option>)}</select>
          <Boton tamano="sm" disabled={!masivo} onClick={() => { a.cambiarEstadoUsoTodos({ clienteId: cliente.id, estadoUso: masivo }); mostrarToast.exito(`Todas las presentaciones pasaron a «${masivo}»`); setMasivo(''); }}>Aplicar</Boton>
        </div>
      </div>
      <div className="usos-grid">
        {estado.productos.map((p) => (
          <div className="uso-item" key={p.id}>
            <span><strong>{p.nombre}</strong><div className="vc-meta">{p.presentacion}</div></span>
            <select aria-label={`Estado de uso de ${p.nombre} ${p.presentacion}`} value={usos[p.id] ?? 'No codificado'} onChange={(e) => a.cambiarEstadoUso({ clienteId: cliente.id, productoId: p.id, estadoUso: e.target.value })}>
              {ESTADOS_USO.map((u) => <option key={u}>{u}</option>)}
            </select>
          </div>
        ))}
      </div>
    </>
  );
}
