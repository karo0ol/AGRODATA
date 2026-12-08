// ConexionContext: estado de la conexión y cola de pendientes (M8 · SYS-FR-075, 078, 079).
//
// useConexion() devuelve:
//   enLinea             true = hay internet · false = sin conexión
//   pendientes          NÚMERO de registros guardados en el dispositivo que aún no se envían
//   ultimaSincronizacion  'AAAA-MM-DD HH:MM' de la última sincronización (o null)
//   alternarConexion()  en el prototipo simula perder o recuperar la conexión (botón de la barra superior)
//   agregarPendiente(op)  guarda un registro en la cola (el almacén de datos lo llama solo)
//   registrarAlSincronizar(fn)  el almacén de datos se «suscribe» para correr su sincronización
//   sincronizarAhora()  fuerza la sincronización (con conexión)
//   requiereConexion(texto)  → true si hay conexión; si no, avisa con un mensaje claro y devuelve false
//
// Al volver la conexión, la cola se envía SOLA, sin ninguna acción del RTC (SYS-FR-075).
// Sin servidor real, el «envío» es simulado: se espera un instante y se vacía la cola.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useToast } from '../hooks/useToast.js';
import { ConexionContext } from './contextos.js';
import { ahoraBogota } from '../utils/fechas.js';

const CLAVE_PENDIENTES = 'agrodata_pendientes';
const CLAVE_SYNC = 'agrodata_ultima_sync';

const leer = (clave, defecto) => { try { return JSON.parse(localStorage.getItem(clave)) ?? defecto; } catch { return defecto; } };

export function ConexionProvider({ children }) {
  const mostrarToast = useToast();
  const [enLinea, setEnLinea] = useState(() => navigator.onLine);
  const [cola, setCola] = useState(() => leer(CLAVE_PENDIENTES, []));
  const [ultimaSincronizacion, setUltima] = useState(() => leer(CLAVE_SYNC, null));
  const anterior = useRef(enLinea);
  const manejadores = useRef(new Set());

  useEffect(() => {
    const on = () => setEnLinea(true);
    const off = () => setEnLinea(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  useEffect(() => {
    if (anterior.current === enLinea) return;
    anterior.current = enLinea;
    if (enLinea) mostrarToast.exito('Conexión recuperada');
    else mostrarToast.advertencia('Sin conexión: tus cambios se guardan en el dispositivo y se enviarán al volver internet');
  }, [enLinea, mostrarToast]);

  useEffect(() => { localStorage.setItem(CLAVE_PENDIENTES, JSON.stringify(cola)); }, [cola]);

  const registrarAlSincronizar = useCallback((fn) => {
    manejadores.current.add(fn);
    return () => manejadores.current.delete(fn);
  }, []);

  const correrManejadores = useCallback(() => {
    const ahora = `${ahoraBogota().fecha} ${ahoraBogota().hora}`;
    manejadores.current.forEach((fn) => fn());
    setUltima(ahora);
    localStorage.setItem(CLAVE_SYNC, JSON.stringify(ahora));
  }, []);

  // Con internet y registros pendientes: se envían solos (simulado)
  useEffect(() => {
    if (!enLinea || cola.length === 0) return undefined;
    const t = setTimeout(() => {
      const n = cola.length;
      setCola([]);
      correrManejadores();
      mostrarToast(`${n} registro(s) sincronizado(s) con el servidor`);
    }, 900);
    return () => clearTimeout(t);
  }, [enLinea, cola, mostrarToast, correrManejadores]);

  const alternarConexion = useCallback(() => setEnLinea((v) => !v), []);
  const agregarPendiente = useCallback((op) => {
    setCola((prev) => [...prev, { ...op, idLocal: crypto.randomUUID(), creadoEn: new Date().toISOString() }]);
  }, []);
  const sincronizarAhora = useCallback(() => { if (enLinea) correrManejadores(); }, [enLinea, correrManejadores]);

  // SYS-FR-079: mensaje claro con la causa y la acción cuando una función necesita internet
  const requiereConexion = useCallback((que = 'Esta función') => {
    if (enLinea) return true;
    mostrarToast.error(`${que} requiere conexión a internet. Conéctate e inténtalo de nuevo.`);
    return false;
  }, [enLinea, mostrarToast]);

  const valor = useMemo(
    () => ({ enLinea, pendientes: cola.length, ultimaSincronizacion, alternarConexion, agregarPendiente, registrarAlSincronizar, sincronizarAhora, requiereConexion }),
    [enLinea, cola.length, ultimaSincronizacion, alternarConexion, agregarPendiente, registrarAlSincronizar, sincronizarAhora, requiereConexion],
  );
  return <ConexionContext.Provider value={valor}>{children}</ConexionContext.Provider>;
}
