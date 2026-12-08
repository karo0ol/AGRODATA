// useSalida: cierre de sesión manual (M1 · SYS-FR-004 y 120).
//   - Sin registros pendientes: cierra directo.
//   - Con pendientes y conexión: advierte y ofrece sincronizarlos primero.
//   - Con pendientes y SIN conexión: deja salir; los datos NO se borran del dispositivo y se
//     sincronizan cuando el RTC vuelva a iniciar sesión con internet.
//
// Uso:  const { pedirSalida, modalSalida } = useSalida();   →  <button onClick={pedirSalida}> … {modalSalida}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useConexion } from '../../hooks/useConexion.js';
import { useToast } from '../../hooks/useToast.js';
import Modal from '../ui/Modal.jsx';
import Boton from '../ui/Boton.jsx';

export function useSalida() {
  const { cerrarSesion } = useAuth();
  const { pendientes, enLinea } = useConexion();
  const mostrarToast = useToast();
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);

  const salirYa = (aviso) => {
    setAbierto(false);
    cerrarSesion();
    navigate('/login');
    mostrarToast(aviso ?? 'Sesión cerrada');
  };

  const pedirSalida = () => {
    if (pendientes > 0) { setAbierto(true); return; }
    salirYa();
  };

  const modalSalida = abierto && (
    <Modal titulo="Tienes registros sin sincronizar" onCerrar={() => setAbierto(false)} tamano="sm">
      <p style={{ marginBottom: 14 }}>
        Hay <strong>{pendientes}</strong> registro(s) guardados en este dispositivo que todavía no se enviaron al servidor.
      </p>
      {enLinea ? (
        <>
          <p className="vc-meta" style={{ marginBottom: 16 }}>Espera a que se sincronicen antes de cerrar la sesión. Se envían solos en unos segundos.</p>
          <div className="form-actions">
            <Boton variante="contorno" onClick={() => setAbierto(false)}>Esperar a que se sincronicen</Boton>
            <Boton variante="peligro" onClick={() => salirYa('Sesión cerrada. Tus registros pendientes siguen guardados en el dispositivo.')}>Cerrar de todos modos</Boton>
          </div>
        </>
      ) : (
        <>
          <p className="vc-meta" style={{ marginBottom: 16 }}>
            No hay conexión, así que no se pueden enviar ahora. Puedes salir: <strong>no se borra nada</strong> del dispositivo y se enviarán cuando vuelvas a iniciar sesión con internet.
          </p>
          <div className="form-actions">
            <Boton variante="contorno" onClick={() => setAbierto(false)}>Cancelar</Boton>
            <Boton onClick={() => salirYa('Sesión cerrada. Tus registros pendientes siguen guardados en el dispositivo.')}>Cerrar la sesión</Boton>
          </div>
        </>
      )}
    </Modal>
  );
  return { pedirSalida, modalSalida };
}
