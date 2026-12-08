// Registro: crear la cuenta del RTC (M1 · SYS-FR-001, SYS-SEC-003 y 014).
// Exige aceptar la política de datos personales y declarar que se cuenta con la autorización de los
// clientes, prospectos y contactos. Se guardan la fecha y la versión de la política aceptada.
// La cuenta queda SIN verificar hasta confirmar el enlace del correo (SYS-FR-002).

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useGuardando } from '../hooks/useGuardando.js';
import { VERSION_POLITICA } from '../data/catalogos.js';
import CampoClave from '../components/ui/CampoClave.jsx';

export default function Registro() {
  const { registrar } = useAuth();
  const navigate = useNavigate();
  const [guardando, protegido] = useGuardando();

  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [acepta, setAcepta] = useState(false);
  const [declara, setDeclara] = useState(false);
  const [error, setError] = useState('');

  const enviar = protegido(async (e) => {
    e.preventDefault();
    if (clave !== confirmar) { setError('Las contraseñas no coinciden. Escríbelas de nuevo.'); return; }
    const r = await registrar({ nombre, correo, clave, acepta, declara });
    if (!r.ok) { setError(r.error); return; }
    navigate('/verificar-correo', { state: { correo } });
  });

  return (
    <div className="login-box">
      <div className="brand"><div className="logo-mark">🌱</div><h1>AgroData</h1></div>
      <h2>Crea tu cuenta</h2>
      <p className="sub">Regístrate con tu correo para empezar a gestionar tu cartera</p>
      {error && <div className="form-error" role="alert">{error}</div>}

      <form onSubmit={enviar} noValidate>
        <div className="field">
          <label htmlFor="reg-nombre">Nombre completo</label>
          <div className="input-wrap"><input id="reg-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre y apellido" autoComplete="name" required /></div>
        </div>
        <div className="field">
          <label htmlFor="reg-correo">Correo electrónico</label>
          <div className="input-wrap"><input id="reg-correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="nombre@correo.com" autoComplete="email" required /></div>
        </div>
        <CampoClave id="reg-clave" etiqueta="Contraseña (mínimo 10 caracteres, con letras y números)" valor={clave} onChange={setClave} autoComplete="new-password" minLength={10} />
        <CampoClave id="reg-confirmar" etiqueta="Confirmar contraseña" valor={confirmar} onChange={setConfirmar} autoComplete="new-password" minLength={10} />

        <div className="privacy-check">
          <input id="reg-acepta" type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} />
          <label htmlFor="reg-acepta">
            Acepto la <Link to="/politica" target="_blank">política de tratamiento de datos personales</Link> (versión {VERSION_POLITICA}), que informa que los datos se almacenan en servidores en el exterior (São Paulo, Brasil)
            y que los correos se envían desde una cuenta de Gmail.
          </label>
        </div>
        <div className="privacy-check">
          <input id="reg-declara" type="checkbox" checked={declara} onChange={(e) => setDeclara(e.target.checked)} />
          <label htmlFor="reg-declara">
            Declaro que soy el responsable del tratamiento y que cuento con la autorización de mis clientes, prospectos y personas de contacto para tratar sus datos (Ley 1581 de 2012).
          </label>
        </div>

        <button type="submit" className="btn btn-primary" disabled={guardando}><UserPlus size={16} /> {guardando ? 'Creando…' : 'Crear cuenta'}</button>
      </form>
      <Link className="forgot-link" to="/login">← Ya tengo cuenta, iniciar sesión</Link>
    </div>
  );
}
