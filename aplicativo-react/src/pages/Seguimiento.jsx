// Seguimiento: clientes que requieren contacto según su historial y su presupuesto (M6 · SYS-FR-052 a 059, 137, 138, 162).
//   - Regulares: aparecen cuando pasan más días sin comprar que su frecuencia + la tolerancia (por defecto 20 %, se cambia en el perfil).
//   - Por meses: aparecen en un mes pronosticado (del año anterior o de compras proyectadas) que aún no tiene compra.
//   - Sin frecuencia: clientes regulares con menos de 2 compras, para que el RTC les ponga una frecuencia a mano.
//   - Se puede filtrar por mes de compra y ver los controles a 3 y 6 meses.
// Los valores calculados (frecuencia, última compra…) son los descargados del servidor: sin conexión se ven los últimos.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus } from 'lucide-react';
import { useDatos } from '../hooks/useDatos.js';
import { useConexion } from '../hooks/useConexion.js';
import { useToast } from '../hooks/useToast.js';
import Boton from '../components/ui/Boton.jsx';
import Insignia from '../components/ui/Insignia.jsx';
import Tabla from '../components/ui/Tabla.jsx';
import CampoTexto from '../components/ui/CampoTexto.jsx';
import FormularioVisita from '../components/agenda/FormularioVisita.jsx';
import FormularioResultadoVisita from '../components/agenda/FormularioResultadoVisita.jsx';
import { clasificarSeguimiento, clientesConComprasEnMes } from '../dominio/seguimiento.js';
import { nombreMesDeNumero, formatearFecha, formatearFechaHora } from '../utils/fechas.js';

const TABS = ['Requieren seguimiento', 'Sin frecuencia', 'Por mes de compra', 'Controles 3 y 6 meses'];

export default function Seguimiento() {
  const { estado, a, hoy } = useDatos();
  const { enLinea } = useConexion();
  const mostrarToast = useToast();
  const [tab, setTab] = useState(TABS[0]);
  const [visita, setVisita] = useState(null);
  const [control, setControl] = useState(null);
  const [anio, setAnio] = useState(String(hoy.slice(0, 4)));
  const [mes, setMes] = useState(String(Number(hoy.slice(5, 7))));
  const [freq, setFreq] = useState({});

  const seg = clasificarSeguimiento(estado, hoy);
  const nombre = (c) => c.nombre;
  const delMes = clientesConComprasEnMes(estado.ventas, anio, mes).map((id) => estado.clientes.find((c) => c.id === id)).filter((c) => c && !c.anonimizadoEn);
  const controles = estado.actividades.filter((x) => x.tipo.startsWith('Control')).sort((x, y) => x.fecha.localeCompare(y.fecha));

  return (
    <>
      <div className="page-head"><div><h2>Seguimiento</h2><div className="subtitle">Tolerancia del {seg.tolerancia} % sobre la frecuencia de compra · se cambia en tu perfil</div></div></div>
      {!enLinea && <div className="banner-warn" role="status">Sin conexión: se muestran los últimos valores calculados{estado.ultimaSincronizacion ? ` (${formatearFechaHora(estado.ultimaSincronizacion)})` : ''}. Se actualizan al sincronizar.</div>}
      <div className="tabs" role="tablist" style={{ marginBottom: 14 }}>
        {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}{t === TABS[0] ? ` (${seg.requieren.length})` : t === TABS[1] ? ` (${seg.sinFrecuencia.length})` : ''}</button>)}
      </div>

      {tab === TABS[0] && (
        <div className="card">
          <Tabla etiqueta="Clientes que requieren seguimiento" filas={seg.requieren.map((r) => ({ ...r, id: r.cliente.id }))} mensajeVacio="Ningún cliente está atrasado. ¡Buen trabajo!" columnas={[
            { clave: 'cliente', titulo: 'Cliente', render: (r) => <Link to={`/clientes/${r.cliente.id}`}><strong>{nombre(r.cliente)}</strong></Link> },
            { clave: 'patron', titulo: 'Patrón', render: (r) => <Insignia color={r.patron === 'Por meses' ? 'morado' : 'gris'}>{r.patron}</Insignia> },
            { clave: 'ultimaCompra', titulo: 'Última compra', render: (r) => (r.ultimaCompra ? formatearFecha(r.ultimaCompra) : '—') },
            { clave: 'motivo', titulo: 'Por qué aparece', render: (r) => r.patron === 'Por meses' ? `${nombreMesDeNumero(r.mesesPendientes[0])} estaba pronosticado y no hay compra` : r.motivo },
            { clave: 'acc', titulo: '', render: (r) => <Boton tamano="sm" icono={CalendarPlus} onClick={() => setVisita(r.cliente.id)}>Programar visita</Boton> },
          ]} />
        </div>
      )}

      {tab === TABS[1] && (
        <div className="card">
          <p className="vc-meta">Son clientes «regulares» con menos de 2 compras: aún no se puede calcular su frecuencia. Escríbela tú para que entren al seguimiento.</p>
          <Tabla etiqueta="Clientes sin frecuencia" filas={seg.sinFrecuencia.map((r) => ({ ...r, id: r.cliente.id }))} mensajeVacio="Todos tus clientes tienen frecuencia." columnas={[
            { clave: 'cliente', titulo: 'Cliente', render: (r) => <Link to={`/clientes/${r.cliente.id}`}><strong>{nombre(r.cliente)}</strong></Link> },
            { clave: 'numCompras', titulo: 'Compras' },
            { clave: 'ultimaCompra', titulo: 'Última', render: (r) => (r.ultimaCompra ? formatearFecha(r.ultimaCompra) : '—') },
            { clave: 'f', titulo: 'Frecuencia (días)', render: (r) => (
              <span style={{ display: 'flex', gap: 6 }}>
                <input aria-label={`Frecuencia de ${r.cliente.nombre}`} type="number" min={1} max={730} style={{ width: 80 }} value={freq[r.cliente.id] ?? ''} onChange={(e) => setFreq({ ...freq, [r.cliente.id]: e.target.value })} />
                <Boton tamano="sm" onClick={() => { const x = a.ajustarFrecuencia({ id: r.cliente.id, dias: freq[r.cliente.id] }); x.ok ? mostrarToast.exito('Frecuencia guardada') : mostrarToast.error(x.error); }}>Guardar</Boton>
              </span>) },
          ]} />
        </div>
      )}

      {tab === TABS[2] && (
        <div className="card">
          <div className="form-grid">
            <CampoTexto etiqueta="Año" tipo="number" valor={anio} onChange={setAnio} />
            <div className="fld"><label htmlFor="mes-compra">Mes</label><select id="mes-compra" value={mes} onChange={(e) => setMes(e.target.value)}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{nombreMesDeNumero(i + 1)}</option>)}</select></div>
          </div>
          <p className="vc-meta">Clientes que compraron en {nombreMesDeNumero(Number(mes))} de {anio}: <strong>{delMes.length}</strong></p>
          <Tabla etiqueta="Clientes con compras en el mes" filas={delMes} mensajeVacio="Ningún cliente compró en ese mes." columnas={[
            { clave: 'nombre', titulo: 'Cliente', render: (c) => <Link to={`/clientes/${c.id}`}>{c.nombre}</Link> }, { clave: 'zona', titulo: 'Zona' }, { clave: 'estado', titulo: 'Estado' },
          ]} />
        </div>
      )}

      {tab === TABS[3] && (
        <div className="card">
          <p className="vc-meta">Cada cliente creado en la app (o convertido de prospecto) tiene un control a los 3 y a los 6 meses. Los controles vencidos siguen pendientes hasta que registres su resultado.</p>
          <Tabla etiqueta="Controles" filas={controles} mensajeVacio="No hay controles." columnas={[
            { clave: 'tipo', titulo: 'Control' },
            { clave: 'clienteId', titulo: 'Cliente', render: (x) => <Link to={`/clientes/${x.clienteId}`}>{estado.clientes.find((c) => c.id === x.clienteId)?.nombre}</Link> },
            { clave: 'fecha', titulo: 'Fecha', render: (x) => formatearFecha(x.fecha) },
            { clave: 'estado', titulo: 'Estado', render: (x) => <Insignia color={x.estado === 'Realizada' ? 'verde' : x.fecha < hoy ? 'rojo' : 'amarillo'}>{x.estado === 'Programada' && x.fecha < hoy ? 'Vencido' : x.estado}</Insignia> },
            { clave: 'acc', titulo: '', render: (x) => <Boton tamano="sm" variante={x.estado === 'Realizada' ? 'contorno' : 'primario'} onClick={() => setControl(x)}>{x.estado === 'Realizada' ? 'Ver resultado' : 'Registrar resultado'}</Boton> },
          ]} />
        </div>
      )}
      {visita && <FormularioVisita clienteId={visita} onCerrar={() => setVisita(null)} />}
      {control && <FormularioResultadoVisita actividad={control} onCerrar={() => setControl(null)} />}
    </>
  );
}
