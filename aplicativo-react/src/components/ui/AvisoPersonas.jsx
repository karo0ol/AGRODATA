// AvisoPersonas: aviso bajo los campos de texto libre (SYS-SEC-021): no escribir nombres de personas.
import { Info } from 'lucide-react';

export default function AvisoPersonas({ children }) {
  return (
    <p className="aviso-personas" role="note">
      <Info size={13} aria-hidden="true" /> {children ?? 'No escribas nombres de personas en este campo: son datos personales (Ley 1581 de 2012).'}
    </p>
  );
}
