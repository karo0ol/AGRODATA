// ResumenCumplimiento: % de cumplimiento de compromisos (M4 · SYS-FR-041).
// = cumplidos ÷ (cumplidos + incumplidos). Los pendientes no cuentan; sin datos dice «Sin datos». Los incumplidos se conservan.
import { resumirCompromisos, textoCumplimiento } from '../../dominio/compromisos.js';

export default function ResumenCumplimiento({ compromisos, titulo = 'Cumplimiento de compromisos' }) {
  const r = resumirCompromisos(compromisos);
  return (
    <div className="kpi-card" role="group" aria-label={titulo}>
      <div className="kpi-label">{titulo}</div>
      <div className="kpi-value">{textoCumplimiento(r.porcentaje)}</div>
      <div className="kpi-delta">{r.cumplidos} cumplido(s) · {r.incumplidos} incumplido(s) · {r.pendientes} pendiente(s)</div>
      {r.porcentaje != null && <div className="progress-bar-lg" aria-hidden="true"><div style={{ width: `${r.porcentaje}%`, height: '100%', background: 'var(--verde, #2e7d4f)', borderRadius: 'inherit' }} /></div>}
    </div>
  );
}
