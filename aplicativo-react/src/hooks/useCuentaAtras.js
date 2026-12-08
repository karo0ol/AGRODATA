import { useEffect, useState } from 'react';

// Cuenta regresiva en segundos (para los 60 s entre solicitudes de enlace, SYS-FR-118).
// const [segundos, reiniciar] = useCuentaAtras(() => segundosParaReenviar(...));
export function useCuentaAtras(calcular) {
  const [s, setS] = useState(() => calcular());
  useEffect(() => {
    if (s <= 0) return undefined;
    const t = setTimeout(() => setS(calcular()), 1000);
    return () => clearTimeout(t);
  }, [s]);   // eslint-disable-line react-hooks/exhaustive-deps
  return [s, () => setS(calcular())];
}
export default useCuentaAtras;
