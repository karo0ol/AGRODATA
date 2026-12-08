// VerificarCorreo: confirma el correo recién registrado (M1 · SYS-FR-002, 118 y SYS-SEC-005).
// El enlace es de un solo uso y vence en 1 hora. Si venció o ya se usó, se pide uno nuevo
// (con conexión y esperando 60 segundos entre solicitudes).
// En el prototipo el correo se SIMULA con botones.

import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { MailCheck, CircleCheck, TimerOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useCuentaAtras } from '../hooks/useCuentaAtras.js';

export default function VerificarCorreo() {
  const { usarEnlace, vencerEnlace, solicitarEnlace, segundosParaReenviar } = useAuth();
  const navigate = useNavigate();
  const correo = useLocation().state?.correo;
  const [fase, setFase] = useState('espera');       // espera | verificado | vencido
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [espera, recalcular] = useCuentaAtras(() => (correo ? segundosParaReenviar('verificacion', correo) : 0));

  if (!correo) return <Navigate to="/login" replace />;

  const clic = () => setFase(usarEnlace('verificacion', correo).ok ? 'verificado' : 'vencido');
  const reenviar = () => {
    const r = solicitarEnlace('verificacion', correo);
    if (!r.ok) { setError(r.error); recalcular(); return; }
    setError(''); setAviso('Te enviamos un enlace nuevo. El anterior ya no sirve.'); setFase('espera'); recalcular();
  };

  if (fase === 'verificado') {
    return (
      <div className="forgot-card">
        <div className="icon-circle"><CircleCheck color="#fff" /></div>
        <h2>¡Correo verificado!</h2>
        <p>Tu cuenta quedó habilitada. Ya puedes iniciar sesión en AgroData.</p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/login', { state: { mensaje: 'Correo verificado. Ya puedes iniciar sesión.' } })}>Ir a iniciar sesión</button>
      </div>
    );
  }

  return (
    <div className="forgot-card">
      <div className="icon-circle">{fase === 'vencido' ? <TimerOff color="#fff" /> : <MailCheck color="#fff" />}</div>
      <h2>{fase === 'vencido' ? 'El enlace venció o ya se usó' : 'Verifica tu correo'}</h2>
      <p>
        {fase === 'vencido'
          ? 'Los enlaces son de un solo uso y duran 1 hora. Pide uno nuevo para continuar.'
          : <>Te enviamos un enlace de verificación a <strong>{correo}</strong>. Tu cuenta se habilitará solo después de confirmarlo. El enlace vence en 1 hora.</>}
      </p>
      {aviso && fase === 'espera' && <div className="form-ok" role="status">{aviso}</div>}
      {error && <div className="form-error" role="alert">{error}</div>}

      {fase === 'espera' && <button type="button" className="btn btn-primary" onClick={clic}>Simular clic en el enlace del correo</button>}
      {fase === 'espera' && <button type="button" className="link-suave" onClick={() => { vencerEnlace('verificacion', correo); setFase('vencido'); }}>Simular enlace vencido</button>}
      <button type="button" className={`btn ${fase === 'vencido' ? 'btn-primary' : 'btn-outline'}`} onClick={reenviar} disabled={espera > 0}>
        {espera > 0 ? `Pedir un enlace nuevo (en ${espera} s)` : 'Pedir un enlace nuevo'}
      </button>
      <Link className="back-to-login" to="/login">← Volver a iniciar sesión</Link>
    </div>
  );
}
