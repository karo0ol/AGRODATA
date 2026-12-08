// AuthContext: cuenta y sesión del RTC (M1 · SYS-FR-001 a 007, 094 a 096, 118, 120, 121, SYS-SEC-003, 005, 011, 014, 018, 020).
//
// ⚠ PROTOTIPO: aquí se SIMULA lo que en el sistema real hace Supabase Auth (SW-DC-011):
//   - las cuentas, los enlaces del correo y la sesión viven en el dispositivo;
//   - la contraseña se guarda como hash con sal (SHA-256), nunca en texto plano (SYS-SEC-011);
//     en el sistema real el hash lo gestiona la librería de autenticación (SW-DC-008);
//   - «cerrar sesión en todos los dispositivos» funciona entre pestañas del mismo navegador
//     (cada cuenta tiene un número de época; si cambia, las demás sesiones se cierran).
//
// CUENTA DE PRUEBA:  demo@agrodata.co  /  AgroData2026
//
// useAuth() devuelve:
//   usuario                       { nombre, correo } o null
//   registrar({nombre, correo, clave, acepta, declara})   → { ok, error }              (SYS-FR-001)
//   solicitarEnlace(tipo, correo)  tipo: 'verificacion' | 'recuperacion'                (SYS-FR-002, 007, 118)
//   usarEnlace(tipo, correo)       simula el clic en el enlace → { ok, vencido }
//   vencerEnlace(tipo, correo)     (demo) deja el enlace vencido
//   segundosParaReenviar(tipo, correo)                                                  (SYS-FR-118)
//   iniciarSesion(correo, clave)   → { ok, error }                                      (SYS-FR-003)
//   cerrarSesion()                 cierre manual, solo en este dispositivo              (SYS-FR-004)
//   cerrarSesionEnTodos()          revoca las demás sesiones y cierra esta              (SYS-FR-121)
//   cambiarClave(correo, nueva)    recuperación de contraseña                           (SYS-FR-007)
//   actualizarPerfil({nombre}), solicitarCambioCorreo, confirmarCambioCorreo, cancelarCambioCorreo,
//   correoPendiente, cambiarClaveConSesion({actual, nueva})                             (SYS-FR-094 a 096)

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useConexion } from '../hooks/useConexion.js';
import { useToast } from '../hooks/useToast.js';
import { AuthContext } from './contextos.js';
import { registrarEvento, sembrarAuditoria } from '../utils/auditoria.js';
import { hoyISO } from '../utils/fechas.js';
import { VERSION_POLITICA } from '../data/catalogos.js';

const K_CUENTAS = 'agrodata_cuentas';
const K_TOKENS = 'agrodata_tokens';
const K_SESION = 'agrodata_sesion';
const MINUTOS_INACTIVIDAD = 60;           // SYS-FR-005
const VIGENCIA_ENLACE_MS = 60 * 60 * 1000; // SYS-SEC-005: 1 hora
const ESPERA_REENVIO_S = 60;              // SYS-FR-118
const REVISION_SESIONES_MS = 20 * 1000;   // el acceso residual máximo es de 5 minutos (SYS-SEC-018)
const EVENTOS_ACTIVIDAD = ['mousemove', 'keydown', 'click', 'touchstart'];

const leer = (clave, defecto) => { try { return JSON.parse(localStorage.getItem(clave)) ?? defecto; } catch { return defecto; } };
const guardar = (clave, valor) => localStorage.setItem(clave, JSON.stringify(valor));
const normalizarCorreo = (c = '') => c.trim().toLowerCase();

// SYS-SEC-003: al menos 10 caracteres con letras y números
export const claveValida = (clave) => clave.length >= 10 && /[a-zA-Z]/.test(clave) && /\d/.test(clave);
export const MENSAJE_CLAVE = 'La contraseña debe tener al menos 10 caracteres, con letras y números.';

async function hash(clave, sal) {
  const datos = new TextEncoder().encode(`${sal}:${clave}`);
  const buf = await crypto.subtle.digest('SHA-256', datos);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const nuevaSal = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');

// Crea la cuenta de demostración la primera vez
async function cuentasIniciales() {
  const existentes = leer(K_CUENTAS, null);
  if (existentes) return existentes;
  const sal = nuevaSal();
  const demo = [{ nombre: 'Laura Martínez', correo: 'demo@agrodata.co', sal, claveHash: await hash('AgroData2026', sal), verificado: true, correoPendiente: null, fechaAutorizacion: hoyISO(), versionPolitica: VERSION_POLITICA, epoca: 1 }];
  guardar(K_CUENTAS, demo);
  return demo;
}

export function AuthProvider({ children }) {
  const { enLinea } = useConexion();
  const mostrarToast = useToast();
  const [usuario, setUsuario] = useState(() => { const s = leer(K_SESION, null); return s ? { nombre: s.nombre, correo: s.correo } : null; });
  const [correoPendiente, setCorreoPendiente] = useState(() => { const s = leer(K_SESION, null); const c = s && leer(K_CUENTAS, []).find((x) => x.correo === s.correo); return c?.correoPendiente ?? null; });
  const [listo, setListo] = useState(false);
  const temporizador = useRef(null);
  const enLineaAntes = useRef(enLinea);

  useEffect(() => { cuentasIniciales().then(() => setListo(true)); }, []);

  const cuentas = () => leer(K_CUENTAS, []);
  const buscarCuenta = (correo) => cuentas().find((c) => c.correo === normalizarCorreo(correo));
  const actualizarCuenta = (correo, cambios) => guardar(K_CUENTAS, cuentas().map((c) => (c.correo === correo ? { ...c, ...cambios } : c)));

  const cerrarLocal = useCallback(() => {
    // SYS-FR-005 y 120: se cierra la sesión, pero NO se borran los datos locales pendientes de sincronizar
    setUsuario(null); setCorreoPendiente(null);
    localStorage.removeItem(K_SESION);
  }, []);

  /* ----------------------------- enlaces del correo (simulados) ----------------------------- */
  const tokens = () => leer(K_TOKENS, []);
  const ultimoToken = (tipo, correo) => tokens().filter((t) => t.tipo === tipo && t.correo === normalizarCorreo(correo)).sort((a, b) => b.creadoEn - a.creadoEn)[0];

  const segundosParaReenviar = useCallback((tipo, correo) => {
    const t = ultimoToken(tipo, correo);
    if (!t) return 0;
    return Math.max(0, Math.ceil((t.creadoEn + ESPERA_REENVIO_S * 1000 - Date.now()) / 1000));
  }, []);

  // «Envía» un enlace nuevo. Necesita internet (SYS-FR-079) y respeta los 60 segundos entre solicitudes (SYS-FR-118)
  const solicitarEnlace = useCallback((tipo, correo) => {
    if (!navigator.onLine && !enLinea) return { ok: false, error: 'Pedir un enlace requiere conexión a internet. Conéctate e inténtalo de nuevo.' };
    const espera = segundosParaReenviar(tipo, correo);
    if (espera > 0) return { ok: false, error: `Espera ${espera} segundos antes de pedir otro enlace.` };
    // Para no revelar qué correos existen, solo se crea el enlace si la cuenta existe, pero se responde igual
    const cuenta = buscarCuenta(correo);
    const ahora = Date.now();
    guardar(K_TOKENS, [...tokens(), { id: crypto.randomUUID(), tipo, correo: normalizarCorreo(correo), creadoEn: ahora, venceEn: ahora + VIGENCIA_ENLACE_MS, usado: false, existe: Boolean(cuenta) }]);
    if (tipo === 'recuperacion' && cuenta) registrarEvento(cuenta.correo, 'Recuperación de contraseña', 'Solicitud de enlace de recuperación');
    return { ok: true };
  }, [enLinea, segundosParaReenviar]);

  // Simula el clic en el enlace: de un solo uso y con vencimiento de 1 hora
  const usarEnlace = useCallback((tipo, correo) => {
    const t = ultimoToken(tipo, correo);
    if (!t || t.usado || t.venceEn < Date.now()) return { ok: false, vencido: true };
    guardar(K_TOKENS, tokens().map((x) => (x.id === t.id ? { ...x, usado: true } : x)));
    if (tipo === 'verificacion') { const c = buscarCuenta(correo); if (c) actualizarCuenta(c.correo, { verificado: true }); }
    return { ok: true };
  }, []);

  const vencerEnlace = useCallback((tipo, correo) => {
    const t = ultimoToken(tipo, correo);
    if (t) guardar(K_TOKENS, tokens().map((x) => (x.id === t.id ? { ...x, venceEn: Date.now() - 1000 } : x)));
  }, []);

  /* ----------------------------- registro e inicio de sesión ----------------------------- */
  const registrar = useCallback(async ({ nombre, correo, clave, acepta, declara }) => {
    if (!navigator.onLine && !enLinea) return { ok: false, error: 'Crear una cuenta requiere conexión a internet. Conéctate e inténtalo de nuevo.' };
    if (!claveValida(clave)) return { ok: false, error: MENSAJE_CLAVE };
    // SYS-FR-001 y SYS-SEC-014: sin aceptar la política y la declaración no se crea la cuenta
    if (!acepta || !declara) return { ok: false, error: 'Debes aceptar la política de tratamiento de datos personales y declarar que cuentas con la autorización de tus clientes para crear tu cuenta.' };
    if (buscarCuenta(correo)) return { ok: false, error: 'Ya existe una cuenta con ese correo. Inicia sesión o recupera tu contraseña.' };
    const sal = nuevaSal();
    guardar(K_CUENTAS, [...cuentas(), {
      nombre: nombre.trim(), correo: normalizarCorreo(correo), sal, claveHash: await hash(clave, sal), verificado: false, correoPendiente: null,
      fechaAutorizacion: hoyISO(), versionPolitica: VERSION_POLITICA, epoca: 1,       // fecha y versión de la política aceptada
    }]);
    return solicitarEnlace('verificacion', correo);
  }, [enLinea, solicitarEnlace]);

  const iniciarSesion = useCallback(async (correo, clave) => {
    // SYS-FR-079: iniciar sesión (también tras cerrarla) requiere internet
    if (!enLinea) return { ok: false, error: 'Iniciar sesión requiere conexión a internet. Conéctate e inténtalo de nuevo.' };
    const cuenta = buscarCuenta(correo);
    if (!cuenta || cuenta.claveHash !== await hash(clave, cuenta.sal)) return { ok: false, error: 'Correo o contraseña incorrectos. Revísalos e inténtalo de nuevo.' };
    if (!cuenta.verificado) return { ok: false, noVerificado: true, error: 'Primero debes verificar tu correo con el enlace que te enviamos para poder ingresar.' };
    const sesion = { nombre: cuenta.nombre, correo: cuenta.correo, epoca: cuenta.epoca };
    guardar(K_SESION, sesion);
    setUsuario({ nombre: cuenta.nombre, correo: cuenta.correo });
    setCorreoPendiente(cuenta.correoPendiente ?? null);
    if (cuenta.correo === 'demo@agrodata.co') sembrarAuditoria(cuenta.correo, hoyISO());
    registrarEvento(cuenta.correo, 'Inicio de sesión', 'Inicio de sesión desde este dispositivo');
    return { ok: true };
  }, [enLinea]);

  const cerrarSesion = useCallback(() => cerrarLocal(), [cerrarLocal]);

  // SYS-FR-121: revoca de inmediato las demás sesiones (subiendo la época de la cuenta) y cierra esta
  const cerrarSesionEnTodos = useCallback(() => {
    if (!usuario) return { ok: false, error: 'No hay sesión iniciada.' };
    if (!enLinea) return { ok: false, error: 'Cerrar la sesión en todos los dispositivos requiere conexión a internet.' };
    const c = buscarCuenta(usuario.correo);
    actualizarCuenta(usuario.correo, { epoca: (c?.epoca ?? 1) + 1 });
    registrarEvento(usuario.correo, 'Cierre de sesión en todos los dispositivos', 'Se revocaron todas las sesiones');
    cerrarLocal();
    return { ok: true };
  }, [usuario, enLinea, cerrarLocal]);

  const cambiarClave = useCallback(async (correo, nueva) => {
    if (!claveValida(nueva)) return { ok: false, error: MENSAJE_CLAVE };
    const c = buscarCuenta(correo);
    if (c) {
      const sal = nuevaSal();
      actualizarCuenta(c.correo, { sal, claveHash: await hash(nueva, sal), epoca: c.epoca + 1 });
      registrarEvento(c.correo, 'Cambio de contraseña', 'Contraseña restablecida con el enlace del correo');
    }
    return { ok: true };       // responde igual exista o no la cuenta, para no revelar correos
  }, []);

  /* ----------------------------- perfil (SYS-FR-094 a 096) ----------------------------- */
  const SIN_CUENTA = { ok: false, error: 'No se encontró tu cuenta. Cierra la sesión e ingresa de nuevo.' };

  const actualizarPerfil = useCallback(({ nombre }) => {
    const c = usuario && buscarCuenta(usuario.correo);
    if (!c) return SIN_CUENTA;
    const limpio = nombre.trim();
    if (limpio.length < 2) return { ok: false, error: 'Escribe tu nombre (mínimo 2 caracteres).' };
    actualizarCuenta(c.correo, { nombre: limpio });
    const s = leer(K_SESION, {}); guardar(K_SESION, { ...s, nombre: limpio });
    setUsuario({ nombre: limpio, correo: c.correo });
    return { ok: true };
  }, [usuario]);

  const solicitarCambioCorreo = useCallback((correoNuevo) => {
    const nuevo = normalizarCorreo(correoNuevo);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nuevo)) return { ok: false, error: 'Escribe un correo válido, por ejemplo nombre@correo.com.' };
    if (nuevo === usuario.correo) return { ok: false, error: 'Ese ya es el correo de tu cuenta.' };
    if (buscarCuenta(nuevo)) return { ok: false, error: 'Ese correo no está disponible. Prueba con otro.' };
    actualizarCuenta(usuario.correo, { correoPendiente: nuevo });
    setCorreoPendiente(nuevo);     // el correo actual sigue siendo el de la cuenta hasta confirmar
    return { ok: true };
  }, [usuario]);

  const confirmarCambioCorreo = useCallback(() => {
    const c = usuario && buscarCuenta(usuario.correo);
    if (!c?.correoPendiente) return SIN_CUENTA;
    if (buscarCuenta(c.correoPendiente)) { actualizarCuenta(c.correo, { correoPendiente: null }); setCorreoPendiente(null); return { ok: false, error: 'Ese correo ya no está disponible. Solicita el cambio con otro.' }; }
    const viejo = c.correo; const nuevo = c.correoPendiente;
    // Los datos del RTC están guardados por correo: se mueven al correo nuevo
    ['agrodata_auditoria_', 'agrodata_anonimizaciones_'].forEach((p) => { const v = localStorage.getItem(p + viejo); if (v) { localStorage.setItem(p + nuevo, v); localStorage.removeItem(p + viejo); } });
    actualizarCuenta(viejo, { correo: nuevo, correoPendiente: null, verificado: true });
    guardar(K_SESION, { ...leer(K_SESION, {}), correo: nuevo });
    setUsuario({ nombre: c.nombre, correo: nuevo }); setCorreoPendiente(null);
    registrarEvento(nuevo, 'Cambio de correo', 'Correo de la cuenta actualizado');
    return { ok: true, correoAnterior: viejo, correoNuevo: nuevo };
  }, [usuario]);

  const cancelarCambioCorreo = useCallback(() => { if (usuario) actualizarCuenta(usuario.correo, { correoPendiente: null }); setCorreoPendiente(null); }, [usuario]);

  // SYS-FR-096: cambia la contraseña y revoca las demás sesiones (esta se mantiene con la época nueva)
  const cambiarClaveConSesion = useCallback(async ({ actual, nueva }) => {
    const c = usuario && buscarCuenta(usuario.correo);
    if (!c) return SIN_CUENTA;
    if (c.claveHash !== await hash(actual, c.sal)) return { ok: false, error: 'La contraseña actual no es correcta.' };
    if (!claveValida(nueva)) return { ok: false, error: MENSAJE_CLAVE };
    if (nueva === actual) return { ok: false, error: 'La nueva contraseña debe ser distinta de la actual.' };
    const sal = nuevaSal(); const epoca = c.epoca + 1;
    actualizarCuenta(c.correo, { sal, claveHash: await hash(nueva, sal), epoca });
    guardar(K_SESION, { ...leer(K_SESION, {}), epoca });
    registrarEvento(c.correo, 'Cambio de contraseña', 'Cambio con la sesión iniciada; se cerraron las demás sesiones');
    return { ok: true };
  }, [usuario]);

  /* ----------------------------- vigilancia de la sesión ----------------------------- */

  // SYS-FR-005: 1 hora sin actividad cierra la sesión, pero SOLO con conexión
  useEffect(() => {
    const limpiar = () => clearTimeout(temporizador.current);
    if (!usuario || !enLinea) { limpiar(); return undefined; }
    const reiniciar = () => {
      limpiar();
      temporizador.current = setTimeout(() => { cerrarLocal(); mostrarToast.advertencia('Tu sesión se cerró por inactividad. Tus datos pendientes siguen guardados en el dispositivo.'); }, MINUTOS_INACTIVIDAD * 60 * 1000);
    };
    reiniciar();
    EVENTOS_ACTIVIDAD.forEach((ev) => window.addEventListener(ev, reiniciar));
    return () => { limpiar(); EVENTOS_ACTIVIDAD.forEach((ev) => window.removeEventListener(ev, reiniciar)); };
  }, [usuario, enLinea, cerrarLocal, mostrarToast]);

  // SYS-FR-006, 121 y SYS-SEC-018: con conexión se revalida la sesión (la época debe coincidir). Sin conexión no.
  useEffect(() => {
    if (!usuario) return undefined;
    const revisar = (avisar) => {
      const sesion = leer(K_SESION, null);
      const cuenta = buscarCuenta(usuario.correo);
      if (!sesion || !cuenta || cuenta.epoca !== sesion.epoca) {
        cerrarLocal();
        mostrarToast.advertencia('Tu sesión se cerró desde otro dispositivo. Inicia sesión de nuevo.');
      } else if (avisar) mostrarToast('Sesión revalidada');
    };
    if (enLinea && !enLineaAntes.current) revisar(true);
    enLineaAntes.current = enLinea;
    if (!enLinea) return undefined;
    const id = setInterval(() => revisar(false), REVISION_SESIONES_MS);
    const alAlmacenar = (e) => { if (e.key === K_CUENTAS || e.key === K_SESION) revisar(false); };
    window.addEventListener('storage', alAlmacenar);
    return () => { clearInterval(id); window.removeEventListener('storage', alAlmacenar); };
  }, [usuario, enLinea, cerrarLocal, mostrarToast]);

  const valor = useMemo(() => ({
    usuario, listo, registrar, solicitarEnlace, usarEnlace, vencerEnlace, segundosParaReenviar, iniciarSesion, cerrarSesion, cerrarSesionEnTodos, cambiarClave,
    actualizarPerfil, correoPendiente, solicitarCambioCorreo, confirmarCambioCorreo, cancelarCambioCorreo, cambiarClaveConSesion,
  }), [usuario, listo, registrar, solicitarEnlace, usarEnlace, vencerEnlace, segundosParaReenviar, iniciarSesion, cerrarSesion, cerrarSesionEnTodos, cambiarClave,
    actualizarPerfil, correoPendiente, solicitarCambioCorreo, confirmarCambioCorreo, cancelarCambioCorreo, cambiarClaveConSesion]);

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
