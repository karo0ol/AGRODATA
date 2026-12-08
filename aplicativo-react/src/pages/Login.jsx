// Login: inicio de sesión (M1 · SYS-FR-003). Necesita conexión (SYS-FR-079), incluso tras cerrar la sesión.

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useConexion } from '../hooks/useConexion.js';
import { useToast } from '../hooks/useToast.js';
import { useGuardando } from '../hooks/useGuardando.js';
import CampoClave from '../components/ui/CampoClave.jsx';

export default function Login() {
  const { iniciarSesion } = useAuth();
  const { enLinea } = useConexion();
  const mostrarToast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [guardando, protegido] = useGuardando();

  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [sinVerificar, setSinVerificar] = useState(false);
  const mensajeOk = location.state?.mensaje;

  const enviar = protegido(async (e) => {
    e.preventDefault();
    const r = await iniciarSesion(correo, clave);
    if (!r.ok) { setError(r.error); setSinVerificar(Boolean(r.noVerificado)); return; }
    navigate('/');
    mostrarToast('¡Bienvenido a AgroData!');
  });

  return (
    <div className="login-box">
      <div className="brand"><div className="logo-mark">🌱</div><h1>AgroData</h1></div>
      <h2>Bienvenido</h2>
      <p className="sub">Ingresa a tu panel de gestión comercial</p>

      {mensajeOk && <div className="form-ok" role="status">{mensajeOk}</div>}
      {!enLinea && <div className="form-error" role="alert">Sin conexión. Iniciar sesión requiere internet; si ya tenías la sesión abierta, sigue funcionando sin conexión.</div>}
      {error && <div className="form-error" role="alert">{error}</div>}
      {sinVerificar && <Link className="forgot-link" to="/verificar-correo" state={{ correo }}>Reenviar el enlace de verificación</Link>}

      <form onSubmit={enviar} noValidate>
        <div className="field">
          <label htmlFor="login-correo">Correo electrónico</label>
          <div className="input-wrap">
            <input id="login-correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="nombre@correo.com" autoComplete="email" required />
          </div>
        </div>
        <CampoClave id="login-clave" etiqueta="Contraseña" valor={clave} onChange={setClave} autoComplete="current-password" />
        <button type="submit" className="btn btn-primary" disabled={guardando}><LogIn size={16} /> {guardando ? 'Ingresando…' : 'Iniciar sesión'}</button>
      </form>

      <Link className="forgot-link" to="/recuperar-contrasena">¿No recuerdas tu contraseña?</Link>
      <Link className="btn-secondary-link" to="/registro">¿Aún no tienes cuenta? Regístrate</Link>
      <Link className="forgot-link" to="/politica">Política de tratamiento de datos personales</Link>
      <p className="demo-hint">Cuenta de prueba: <strong>demo@agrodata.co</strong> · <strong>AgroData2026</strong></p>
    </div>
  );
}
