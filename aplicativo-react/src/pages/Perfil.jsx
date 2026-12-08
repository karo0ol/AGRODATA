// Perfil: datos de la cuenta, seguridad y preferencias (M1 · SYS-FR-059, 094 a 096, 121, 124, 151, SYS-SEC-018).
//   - Nombre, correo (el cambio se confirma con un enlace al correo nuevo) y contraseña (cambiarla cierra las demás sesiones).
//   - Tolerancia del seguimiento (0 a 100 %). Cambiar el perfil requiere conexión (SYS-FR-079).
//   - Cerrar sesión en todos los dispositivos.
//   - Herramientas de DEMOSTRACIÓN para probar la sincronización entre dispositivos sin tener un segundo celular.

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useDatos } from '../hooks/useDatos.js';
import { useConexion } from '../hooks/useConexion.js';
import { useToast } from '../hooks/useToast.js';
import { useGuardando } from '../hooks/useGuardando.js';
import Boton from '../components/ui/Boton.jsx';
import CampoTexto from '../components/ui/CampoTexto.jsx';
import { VERSION_POLITICA } from '../data/catalogos.js';
import { permisoNotificaciones, pedirPermisoNotificaciones } from '../utils/dispositivo.js';

export default function Perfil() {
  const navigate = useNavigate();
  const { usuario, actualizarPerfil, correoPendiente, solicitarCambioCorreo, confirmarCambioCorreo, cancelarCambioCorreo, cambiarClaveConSesion, cerrarSesionEnTodos } = useAuth();
  const { estado, a, reiniciarDemo, reaplicarAnonimizacionesGuardadas, sincronizarAhora } = useDatos();
  const { requiereConexion, sincronizarAhora: forzarSync } = useConexion();
  const mostrarToast = useToast();
  const [guardando, protegido] = useGuardando();

  const [nombre, setNombre] = useState(usuario.nombre);
  const [correoNuevo, setCorreoNuevo] = useState('');
  const [errCorreo, setErrCorreo] = useState('');
  const [clave, setClave] = useState({ actual: '', nueva: '', confirmar: '' });
  const [errClave, setErrClave] = useState('');
  const [tolerancia, setTolerancia] = useState(estado.perfil.tolerancia);
  const [permiso, setPermiso] = useState(permisoNotificaciones());

  const guardarNombre = () => {
    if (!requiereConexion('Cambiar tu perfil')) return;
    const r = actualizarPerfil({ nombre });
    r.ok ? mostrarToast.exito('Nombre actualizado') : mostrarToast.error(r.error);
  };
  const pedirCorreo = () => {
    if (!requiereConexion('Cambiar el correo')) return;
    const r = solicitarCambioCorreo(correoNuevo);
    if (!r.ok) { setErrCorreo(r.error); return; }
    setErrCorreo(''); mostrarToast.exito('Te enviamos un enlace al correo nuevo. Tu correo actual sigue activo hasta que lo confirmes.');
  };
  const confirmarCorreo = () => { const r = confirmarCambioCorreo(); r.ok ? (mostrarToast.exito('Correo actualizado'), setCorreoNuevo('')) : mostrarToast.error(r.error); };
  const cambiarClave = protegido(async (e) => {
    e.preventDefault();
    if (!requiereConexion('Cambiar la contraseña')) return;
    if (clave.nueva !== clave.confirmar) { setErrClave('Las contraseñas nuevas no coinciden.'); return; }
    const r = await cambiarClaveConSesion({ actual: clave.actual, nueva: clave.nueva });
    if (!r.ok) { setErrClave(r.error); return; }
    setErrClave(''); setClave({ actual: '', nueva: '', confirmar: '' });
    mostrarToast.exito('Contraseña cambiada. Se cerraron tus otras sesiones.');
  });
  const guardarTolerancia = () => {
    if (!requiereConexion('Cambiar la tolerancia')) return;
    const r = a.cambiarTolerancia({ tolerancia });
    r.ok ? mostrarToast.exito('Tolerancia guardada') : mostrarToast.error(r.error);
  };
  const cerrarTodas = () => {
    if (!window.confirm('Se cerrará tu sesión en TODOS los dispositivos, incluido este. ¿Continuar?')) return;
    const r = cerrarSesionEnTodos();
    if (!r.ok) { mostrarToast.error(r.error); return; }
    navigate('/login'); mostrarToast('Cerraste la sesión en todos tus dispositivos');
  };
  const correrSimulacion = (caso) => { const r = a.simularOtroDispositivo({ caso }); if (!r.ok) mostrarToast.error(r.error); };

  return (
    <>
      <div className="page-head"><div><h2>Mi perfil</h2><div className="subtitle">{usuario.correo}</div></div></div>

      <div className="grid-2">
        <div className="card">
          <h3>Datos de la cuenta</h3>
          <CampoTexto etiqueta="Nombre" valor={nombre} onChange={setNombre} />
          <Boton tamano="sm" onClick={guardarNombre}>Guardar nombre</Boton>
          <h3 style={{ marginTop: 18 }}>Correo</h3>
          {correoPendiente ? (
            <>
              <div className="banner-info">Falta confirmar <strong>{correoPendiente}</strong> con el enlace que te enviamos. Mientras tanto sigue activo <strong>{usuario.correo}</strong>.</div>
              <div style={{ display: 'flex', gap: 8 }}><Boton tamano="sm" onClick={confirmarCorreo}>Simular clic en el enlace del correo nuevo</Boton><Boton tamano="sm" variante="contorno" onClick={cancelarCambioCorreo}>Cancelar cambio</Boton></div>
            </>
          ) : (
            <>
              <CampoTexto etiqueta="Correo nuevo" tipo="email" valor={correoNuevo} onChange={(v) => { setCorreoNuevo(v); setErrCorreo(''); }} error={errCorreo} />
              <Boton tamano="sm" onClick={pedirCorreo}>Cambiar correo</Boton>
            </>
          )}
        </div>

        <div className="card">
          <h3>Contraseña</h3>
          {errClave && <div className="form-error" role="alert">{errClave}</div>}
          <form onSubmit={cambiarClave} noValidate>
            <CampoTexto etiqueta="Contraseña actual" tipo="password" valor={clave.actual} onChange={(v) => setClave({ ...clave, actual: v })} autoComplete="current-password" />
            <CampoTexto etiqueta="Contraseña nueva (mínimo 10, con letras y números)" tipo="password" valor={clave.nueva} onChange={(v) => setClave({ ...clave, nueva: v })} autoComplete="new-password" />
            <CampoTexto etiqueta="Confirmar contraseña nueva" tipo="password" valor={clave.confirmar} onChange={(v) => setClave({ ...clave, confirmar: v })} autoComplete="new-password" />
            <Boton type="submit" tamano="sm" cargando={guardando}>Cambiar contraseña</Boton>
          </form>
          <p className="vc-meta">Al cambiarla se cierran tus sesiones en los demás dispositivos.</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Seguimiento de clientes</h3>
          <CampoTexto etiqueta="Tolerancia sobre la frecuencia de compra (0 a 100 %)" tipo="number" min={0} max={100} valor={tolerancia} onChange={setTolerancia}
            ayuda="Un cliente aparece en «Requieren seguimiento» cuando pasan más días sin comprar que su frecuencia + esta tolerancia. Por defecto 20 %." />
          <Boton tamano="sm" onClick={guardarTolerancia}>Guardar tolerancia</Boton>
        </div>
        <div className="card">
          <h3>Seguridad y privacidad</h3>
          <p><ShieldCheck size={14} /> Política de datos aceptada: versión {VERSION_POLITICA}. <Link to="/politica">Leerla</Link></p>
          <p className="vc-meta">Notificaciones: {permiso === 'granted' ? 'activadas' : permiso === 'denied' ? 'desactivadas en el navegador' : permiso === 'unsupported' ? 'no disponibles en este dispositivo' : 'sin decidir'}.</p>
          {permiso === 'default' && <Boton tamano="sm" variante="contorno" onClick={async () => setPermiso(await pedirPermisoNotificaciones())}>Activar notificaciones</Boton>}
          <div style={{ marginTop: 10 }}><Boton variante="peligro" icono={LogOut} onClick={cerrarTodas}>Cerrar sesión en todos los dispositivos</Boton></div>
          <p className="vc-meta">Usa el bloqueo de pantalla y «Encontrar mi dispositivo»: cerrar sesión no borra los datos de un celular sin conexión.</p>
        </div>
      </div>

      <div className="card demo-box">
        <h3>Herramientas de demostración</h3>
        <p className="vc-meta">Solo para probar el prototipo: simulan lo que haría otro dispositivo o una restauración de copia. No existirán en el sistema real.</p>
        <Boton tamano="sm" variante="contorno" onClick={() => correrSimulacion('duplicado')}>Simular cliente duplicado de otro dispositivo</Boton>
        <Boton tamano="sm" variante="contorno" onClick={() => correrSimulacion('visita')}>Simular visita con la misma hora</Boton>
        <Boton tamano="sm" variante="contorno" onClick={() => correrSimulacion('conflicto')}>Simular edición en conflicto</Boton>
        <Boton tamano="sm" onClick={() => { sincronizarAhora(); forzarSync(); mostrarToast.exito('Sincronizado: revisa Clientes, Agenda y el historial del cliente'); }}>Sincronizar ahora</Boton>
        <hr style={{ margin: '12px 0', border: 0, borderTop: '1px solid #e3e9e5' }} />
        <Boton tamano="sm" variante="peligro" onClick={async () => { if (window.confirm('Se restablecerán los datos de ejemplo (simula restaurar una copia de seguridad). ¿Continuar?')) { await reiniciarDemo(); mostrarToast('Datos restablecidos'); } }}>Restaurar datos de ejemplo</Boton>
        <Boton tamano="sm" variante="contorno" onClick={async () => { const n = await reaplicarAnonimizacionesGuardadas(); mostrarToast(n ? `Se volvieron a aplicar ${n} anonimización(es)` : 'No había anonimizaciones por reaplicar'); }}>Volver a aplicar anonimizaciones</Boton>
      </div>
    </>
  );
}
