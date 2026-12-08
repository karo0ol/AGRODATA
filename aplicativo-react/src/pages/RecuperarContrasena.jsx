// RecuperarContrasena: enlace de un solo uso, con vencimiento de 1 hora (M1 · SYS-FR-007, 118 y SYS-SEC-005).
// Pasos:  1 = pedir correo · 2 = «enlace enviado» · 3 = nueva contraseña · 4 = listo · 'vencido'
// Pedir el enlace necesita internet (SYS-FR-079) y hay 60 segundos entre solicitudes (SYS-FR-118).

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, MailCheck, LockKeyhole, CircleCheck, TimerOff } from 'lucide-react';
import { useAuth, } from '../hooks/useAuth.js';
import { useCuentaAtras } from '../hooks/useCuentaAtras.js';
import { useGuardando } from '../hooks/useGuardando.js';
import { claveValida, MENSAJE_CLAVE } from '../context/AuthContext.jsx';
import CampoClave from '../components/ui/CampoClave.jsx';

export default function RecuperarContrasena() {
  const { solicitarEnlace, usarEnlace, vencerEnlace, cambiarClave, segundosParaReenviar } = useAuth();
  const navigate = useNavigate();
  const [guardando, protegido] = useGuardando();
  const [paso, setPaso] = useState(1);
  const [correo, setCorreo] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [error, setError] = useState('');
  const [espera, recalcular] = useCuentaAtras(() => (correo ? segundosParaReenviar('recuperacion', correo) : 0));

  const pedirEnlace = (e) => {
    e?.preventDefault();
    const r = solicitarEnlace('recuperacion', correo);
    if (!r.ok) { setError(r.error); recalcular(); return; }
    setError(''); setPaso(2); recalcular();
  };
  const clicEnlace = () => (usarEnlace('recuperacion', correo).ok ? setPaso(3) : setPaso('vencido'));

  const guardarClave = protegido(async (e) => {
    e.preventDefault();
    if (!claveValida(nueva)) { setError(MENSAJE_CLAVE); return; }
    if (nueva !== confirmar) { setError('Las contraseñas no coinciden. Escríbelas de nuevo.'); return; }
    const r = await cambiarClave(correo, nueva);
    if (!r.ok) { setError(r.error); return; }
    setError(''); setPaso(4);
  });

  if (paso === 'vencido') {
    return (
      <div className="forgot-card">
        <div className="icon-circle"><TimerOff color="#fff" /></div>
        <h2>El enlace venció o ya se usó</h2>
        <p>Los enlaces de recuperación son de un solo uso y duran 1 hora. Pide uno nuevo para continuar.</p>
        {error && <div className="form-error" role="alert">{error}</div>}
        <button type="button" className="btn btn-primary" onClick={pedirEnlace} disabled={espera > 0}>{espera > 0 ? `Pedir un enlace nuevo (en ${espera} s)` : 'Pedir un enlace nuevo'}</button>
        <Link className="back-to-login" to="/login">← Volver a iniciar sesión</Link>
      </div>
    );
  }
  if (paso === 4) {
    return (
      <div className="forgot-card">
        <div className="icon-circle"><CircleCheck color="#fff" /></div>
        <h2>¡Contraseña actualizada!</h2>
        <p>Ya puedes iniciar sesión con tu nueva contraseña.</p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/login', { state: { mensaje: 'Contraseña actualizada. Ya puedes iniciar sesión.' } })}>Ir a iniciar sesión</button>
      </div>
    );
  }
  if (paso === 3) {
    return (
      <div className="forgot-card">
        <div className="icon-circle"><LockKeyhole color="#fff" /></div>
        <h2>Nueva contraseña</h2>
        <p>Elige una contraseña de al menos 10 caracteres, con letras y números.</p>
        {error && <div className="form-error" role="alert">{error}</div>}
        <form onSubmit={guardarClave} noValidate>
          <CampoClave id="rec-nueva" etiqueta="Nueva contraseña" valor={nueva} onChange={setNueva} autoComplete="new-password" minLength={10} />
          <CampoClave id="rec-confirmar" etiqueta="Confirmar contraseña" valor={confirmar} onChange={setConfirmar} autoComplete="new-password" minLength={10} />
          <button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar contraseña'}</button>
        </form>
      </div>
    );
  }
  if (paso === 2) {
    return (
      <div className="forgot-card">
        <div className="icon-circle"><MailCheck color="#fff" /></div>
        <h2>Revisa tu correo</h2>
        <p>Si <strong>{correo}</strong> está registrado, te enviamos un enlace para restablecer tu contraseña. Es de un solo uso y vence en 1 hora.</p>
        {error && <div className="form-error" role="alert">{error}</div>}
        <button type="button" className="btn btn-primary" onClick={clicEnlace}>Simular clic en el enlace del correo</button>
        <button type="button" className="link-suave" onClick={() => { vencerEnlace('recuperacion', correo); setPaso('vencido'); }}>Simular enlace vencido</button>
        <button type="button" className="btn btn-outline" onClick={pedirEnlace} disabled={espera > 0}>{espera > 0 ? `Pedir otro enlace (en ${espera} s)` : 'Pedir otro enlace'}</button>
        <Link className="back-to-login" to="/login">← Volver a iniciar sesión</Link>
      </div>
    );
  }
  return (
    <div className="forgot-card">
      <div className="icon-circle"><KeyRound color="#fff" /></div>
      <h2>Restablecer contraseña</h2>
      <p>Escribe tu correo registrado y te enviaremos un enlace de recuperación.</p>
      {error && <div className="form-error" role="alert">{error}</div>}
      <form onSubmit={pedirEnlace} noValidate>
        <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="nombre@correo.com" autoComplete="email" aria-label="Correo electrónico" required />
        <button type="submit" className="btn btn-primary">Enviar enlace</button>
      </form>
      <Link className="back-to-login" to="/login">← Volver a iniciar sesión</Link>
    </div>
  );
}
