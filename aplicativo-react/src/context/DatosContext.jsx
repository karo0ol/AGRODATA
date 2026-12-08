// DatosContext: el ALMACÉN DE DATOS del RTC, compartido por todas las pantallas.
//
// Antes cada página guardaba su propia copia de las listas (por eso una venta registrada en
// «Ventas» no aparecía en el Panel). Ahora hay UN solo estado, con la forma de las tablas del DDL,
// que se guarda en el dispositivo (IndexedDB) para funcionar sin conexión (SW-DC-006).
//
// useDatos() devuelve:
//   estado         todos los datos (clientes, prospectos, productos, actividades, ventas…)
//   cargando       true mientras se leen los datos del dispositivo
//   a              las acciones: a.crearCliente(datos), a.registrarVenta(datos)… Cada una devuelve
//                  { ok, error?, avisos?, dato?, errores? } y ya se ocupa de:
//                    · aplicar las reglas del SyRS (estados automáticos, validaciones…)
//                    · poner el registro en la cola de pendientes si no hay conexión (SYS-FR-075)
//                    · mostrar los avisos informativos
//   hoy            fecha de hoy en Bogotá (SW-DC-012)
//   anonimizarRegistro(tipo, id)   anonimiza y limpia archivos y registros (SYS-FR-122)
//   cargarDemo() / reiniciarDemo() restablecen los datos de ejemplo

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DatosContext } from './contextos.js';
import { useAuth } from '../hooks/useAuth.js';
import { useConexion } from '../hooks/useConexion.js';
import { useToast } from '../hooks/useToast.js';
import { leerDatos, guardarDatos, borrarDatos, borrarArchivo } from '../utils/almacenLocal.js';
import { ahoraBogota } from '../utils/fechas.js';
import { crearEstadoSemilla, crearEstadoVacio } from '../store/semilla.js';
import * as M from '../store/mutaciones.js';
import * as G from '../store/mutacionesAgenda.js';
import { registrarAnonimizacion, leerAnonimizaciones } from '../utils/auditoria.js';
import { reaplicarAnonimizaciones } from '../dominio/anonimizar.js';

const MUTACIONES = { ...M, ...G };
const clave = (correo) => `datos_v2_${correo}`;
const CUENTA_DEMO = 'demo@agrodata.co';

function ProveedorDeUsuario({ correo, children }) {
  const { enLinea, agregarPendiente, registrarAlSincronizar, ultimaSincronizacion } = useConexion();
  const mostrarToast = useToast();
  const [estado, setEstado] = useState(null);
  const ref = useRef(null);
  const enLineaRef = useRef(enLinea);
  const [hoy, setHoy] = useState(() => ahoraBogota().fecha);
  enLineaRef.current = enLinea;

  const fijar = useCallback((nuevo) => { ref.current = nuevo; setEstado(nuevo); }, []);

  // Carga inicial: los datos del RTC guardados en el dispositivo, o los de ejemplo (cuenta de demostración) / vacíos
  useEffect(() => {
    let vivo = true;
    leerDatos(clave(correo)).then((guardado) => {
      if (!vivo) return;
      const inicial = guardado ?? (correo === CUENTA_DEMO ? crearEstadoSemilla(ahoraBogota().fecha) : crearEstadoVacio());
      fijar(inicial);
    });
    return () => { vivo = false; };
  }, [correo, fijar]);

  // Se guardan en el dispositivo cada vez que cambian (con una pausa corta para no escribir de más)
  useEffect(() => {
    if (!estado) return undefined;
    const t = setTimeout(() => guardarDatos(clave(correo), estado), 250);
    return () => clearTimeout(t);
  }, [estado, correo]);

  const ctx = useCallback(() => {
    const { fecha, hora } = ahoraBogota();
    return { hoy: fecha, ahora: `${fecha} ${hora}`, enLinea: enLineaRef.current, nuevoId: () => crypto.randomUUID() };
  }, []);

  // Ejecuta una mutación sobre el estado ACTUAL (la referencia evita usar datos viejos si el RTC pulsa dos veces)
  const ejecutar = useCallback((mutacion, datos, extra) => {
    if (!ref.current) return { ok: false, error: 'Los datos todavía se están cargando.' };
    const r = mutacion(ref.current, datos, ctx(), extra);
    if (r.ok) {
      fijar(r.estado);
      (r.cola ?? []).forEach((op) => agregarPendiente(op));
      (r.avisos ?? []).forEach((m) => mostrarToast.info(m));
    }
    return r;
  }, [ctx, fijar, agregarPendiente, mostrarToast]);

  const a = useMemo(
    () => Object.fromEntries(Object.entries(MUTACIONES).filter(([, f]) => typeof f === 'function').map(([nombre, f]) => [nombre, (datos, extra) => ejecutar(f, datos, extra)])),
    [ejecutar],
  );

  // Paso del tiempo: «sin registrar» al día siguiente (SYS-FR-155) y cambio de día
  useEffect(() => {
    if (!estado) return undefined;
    const tick = () => { const { fecha } = ahoraBogota(); setHoy(fecha); ejecutar(G.transicionesAutomaticas, {}); };
    tick();
    const id = setInterval(tick, 60 * 1000);
    return () => clearInterval(id);
  }, [!!estado, ejecutar]);   // eslint-disable-line react-hooks/exhaustive-deps

  // Con conexión, los valores «que calcula el servidor» (frecuencia, patrón, última compra) se descargan (SYS-FR-157)
  useEffect(() => { if (estado && enLinea) ejecutar(G.refrescarDerivados, {}); }, [!!estado, enLinea, hoy]);   // eslint-disable-line react-hooks/exhaustive-deps

  // Al enviarse la cola (la lanza ConexionContext al volver internet) se corre la sincronización
  const sincronizarAhora = useCallback(() => {
    const r = ejecutar(G.sincronizar, {});
    return r;
  }, [ejecutar]);
  useEffect(() => registrarAlSincronizar(sincronizarAhora), [registrarAlSincronizar, sincronizarAhora]);

  // SYS-FR-122: anonimizar y limpiar lo que queda fuera de los datos (archivos y registro de anonimizaciones)
  const anonimizarRegistro = useCallback(async (tipo, id) => {
    const r = ejecutar(M.anonimizar, { tipo, id });
    if (r.ok) {
      await Promise.all((r.dato?.archivosEliminados ?? []).map((f) => borrarArchivo(f)));
      registrarAnonimizacion(correo, { tipo, id });
    }
    return r;
  }, [ejecutar, correo]);

  // SYS-FR-154: tras restaurar una copia, volver a aplicar las anonimizaciones guardadas fuera de la base
  const reaplicarAnonimizacionesGuardadas = useCallback(async () => {
    const res = reaplicarAnonimizaciones(ref.current, leerAnonimizaciones(correo), ahoraBogota().fecha);
    if (res.aplicadas > 0) fijar(res.estado);
    await Promise.all(res.archivosEliminados.map((f) => borrarArchivo(f)));
    return res.aplicadas;
  }, [correo, fijar]);

  // Simula una «restauración de copia» para poder probar SYS-FR-154: devuelve los datos de ejemplo
  const reiniciarDemo = useCallback(async () => {
    await borrarDatos(clave(correo));
    fijar(correo === CUENTA_DEMO ? crearEstadoSemilla(ahoraBogota().fecha) : crearEstadoVacio());
  }, [correo, fijar]);

  const valor = useMemo(() => ({
    estado, cargando: !estado, a, hoy, ejecutar, anonimizarRegistro, reaplicarAnonimizacionesGuardadas, reiniciarDemo, sincronizarAhora, ultimaSincronizacion, correo,
  }), [estado, a, hoy, ejecutar, anonimizarRegistro, reaplicarAnonimizacionesGuardadas, reiniciarDemo, sincronizarAhora, ultimaSincronizacion, correo]);

  if (!estado) return <div className="cargando-datos" role="status">Cargando tus datos…</div>;
  return <DatosContext.Provider value={valor}>{children}</DatosContext.Provider>;
}

export function DatosProvider({ children }) {
  const { usuario } = useAuth();
  // Cada RTC tiene sus propios datos (SYS-SEC-002): al cambiar de cuenta se carga otro almacén
  if (!usuario) return <DatosContext.Provider value={null}>{children}</DatosContext.Provider>;
  return <ProveedorDeUsuario key={usuario.correo} correo={usuario.correo}>{children}</ProveedorDeUsuario>;
}
