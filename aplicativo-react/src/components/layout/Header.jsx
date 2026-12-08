// Header: barra superior de las pantallas internas.
//   - Indicador de conexión, pendientes y última sincronización.      (SYS-FR-078)
//   - Campana con punto rojo si hay recordatorios o visitas sin registrar. (SYS-FR-032 y 040)
//   - Perfil del usuario y botón de cerrar sesión (en celular).

import { Link } from 'react-router-dom';
import { Bell, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useDatos } from '../../hooks/useDatos.js';
import { recordatoriosActivos } from '../../dominio/recordatorios.js';
import IndicadorConexion from '../conexion/IndicadorConexion.jsx';
import { useSalida } from './SalidaSesion.jsx';

const iniciales = (nombre = '') => nombre.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

export default function Header() {
  const { usuario } = useAuth();
  const { estado, hoy } = useDatos();
  const { pedirSalida, modalSalida } = useSalida();

  const hayAlertas = recordatoriosActivos(estado, hoy).length > 0
    || estado.actividades.some((a) => a.estado === 'Sin registrar' || a.conConflicto)
    || estado.clientes.some((c) => c.posibleDuplicadoDe);

  return (
    <header className="topbar">
      <IndicadorConexion />
      <Link to="/alertas" className="icon-btn" aria-label={hayAlertas ? 'Ver alertas (hay alertas nuevas)' : 'Ver alertas'}>
        <Bell />
        {hayAlertas && <span className="badge-dot" aria-hidden="true" />}
      </Link>
      <Link to="/perfil" className="profile-chip" aria-label="Mi perfil">
        <div className="avatar">{iniciales(usuario.nombre)}</div>
        <span>{usuario.nombre.split(' ')[0]}</span>
      </Link>
      <button type="button" className="icon-btn solo-movil" onClick={pedirSalida} aria-label="Cerrar sesión"><LogOut /></button>
      {modalSalida}
    </header>
  );
}
