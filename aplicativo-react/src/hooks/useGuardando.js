import { useCallback, useRef, useState } from 'react';

// SYS-FR-113: el botón de guardar se deshabilita mientras se procesa, para que un doble clic
// NO cree dos registros. Uso:
//   const [guardando, protegido] = useGuardando();
//   <Boton type="submit" cargando={guardando}>Guardar</Boton>
//   const enviar = protegido(async (e) => { ... });
export function useGuardando() {
  const [guardando, setGuardando] = useState(false);
  const bloqueo = useRef(false);   // la referencia bloquea el segundo clic AL INSTANTE (el estado tarda un ciclo)
  const protegido = useCallback((fn) => async (...args) => {
    if (bloqueo.current) return undefined;
    bloqueo.current = true;
    setGuardando(true);
    try { return await fn(...args); }
    finally { setTimeout(() => { bloqueo.current = false; setGuardando(false); }, 350); }
  }, []);
  return [guardando, protegido];
}
export default useGuardando;
