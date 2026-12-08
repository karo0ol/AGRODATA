import { useCallback } from 'react';
import { useAuth } from './useAuth.js';
import { registrarEvento } from '../utils/auditoria.js';

// const auditar = useAuditoria(); auditar('Exportación', 'Clientes en Excel');   (SYS-SEC-020)
export function useAuditoria() {
  const { usuario } = useAuth();
  return useCallback((tipo, detalle) => registrarEvento(usuario?.correo, tipo, detalle), [usuario?.correo]);
}
export default useAuditoria;
