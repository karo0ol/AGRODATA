// Auditoria: eventos de la cuenta (M1 · SYS-FR-144, SYS-SEC-020).
// Muestra quién hizo qué y cuándo: inicios de sesión, cambios de correo y contraseña, recuperaciones, documentos, importaciones,
// exportaciones, anonimizaciones (solo con el identificador y la fecha) y cierres de venta. Solo ve los eventos propios y requiere conexión.
import { useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useConexion } from '../hooks/useConexion.js';
import Tabla from '../components/ui/Tabla.jsx';
import { leerEventos } from '../utils/auditoria.js';
import { TIPOS_EVENTO_AUDITORIA } from '../data/catalogos.js';
import { formatearFecha, formatearHora } from '../utils/fechas.js';

export default function Auditoria() {
  const { usuario } = useAuth();
  const { enLinea } = useConexion();
  const [tipo, setTipo] = useState('');
  if (!enLinea) return (<>
    <div className="page-head"><div><h2>Auditoría</h2></div></div>
    <div className="card"><p style={{ display: 'flex', gap: 8, alignItems: 'center' }}><WifiOff size={18} /> La auditoría se consulta en el servidor y requiere conexión a internet. Conéctate e inténtalo de nuevo.</p></div>
  </>);
  const eventos = leerEventos(usuario.correo).filter((e) => !tipo || e.tipo === tipo).map((e) => ({ ...e, id: e.id }));
  return (
    <>
      <div className="page-head"><div><h2>Auditoría</h2><div className="subtitle">Los eventos importantes de tu cuenta</div></div></div>
      <div className="toolbar"><div className="toolbar-left"><select aria-label="Tipo de evento" value={tipo} onChange={(e) => setTipo(e.target.value)}><option value="">Tipo de evento: todos</option>{TIPOS_EVENTO_AUDITORIA.map((t) => <option key={t}>{t}</option>)}</select></div></div>
      <div className="card">
        <Tabla etiqueta="Eventos de auditoría" filas={eventos} mensajeVacio="Aún no hay eventos." columnas={[
          { clave: 'fecha', titulo: 'Fecha', render: (e) => `${formatearFecha(e.fecha)} ${formatearHora(e.hora)}` }, { clave: 'tipo', titulo: 'Evento' }, { clave: 'detalle', titulo: 'Detalle' },
        ]} />
      </div>
    </>
  );
}
