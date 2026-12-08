import { useContext } from 'react';
import { DatosContext } from '../context/contextos.js';

// Datos compartidos del RTC: const { estado, a, hoy } = useDatos();
// (solo dentro de las pantallas con sesión iniciada)
export function useDatos() {
  const contexto = useContext(DatosContext);
  if (!contexto) throw new Error('useDatos solo se puede usar con la sesión iniciada, dentro de un DatosProvider');
  return contexto;
}

export default useDatos;
