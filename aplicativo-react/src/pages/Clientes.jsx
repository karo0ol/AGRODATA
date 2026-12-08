// Clientes: lista de clientes del RTC (M2 · SYS-FR-008, 013, 017, 020, 124).
//   - Filtros por nombre, NIT, zona, grupo, tipo, tipo de persona y estado.
//   - Cada fila muestra qué documentos tiene cargados, por tipo (SYS-FR-017).
//   - Los «posibles duplicados» (creados sin conexión en otro dispositivo) se resuelven aquí (SYS-FR-124).
//   - No hay botón de eliminar clientes: para quitar datos personales se usa «Anonimizar» en la ficha (SYS-FR-111 y 122).

import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, List, Map as MapaIcono, Users, MapPin, ShieldCheck, ShieldAlert } from 'lucide-react';
import { useDatos } from '../hooks/useDatos.js';
import { useToast } from '../hooks/useToast.js';
import Boton from '../components/ui/Boton.jsx';
import Insignia from '../components/ui/Insignia.jsx';
import EstadoVacio from '../components/ui/EstadoVacio.jsx';
import FiltrosClientes from '../components/clientes/FiltrosClientes.jsx';
import FormularioCliente from '../components/clientes/FormularioCliente.jsx';
import { MapaClientes } from '../components/clientes/MapaCliente.jsx';
import { TIPO_DOC_AUTORIZACION } from '../data/catalogos.js';
import { normalizarTexto } from '../utils/texto.js';

const POR_PAGINA = 20;
const COLOR_ESTADO = { Nuevo: 'amarillo', Activo: 'verde', Inactivo: 'gris' };

export default function Clientes() {
  const { estado, a } = useDatos();
  const mostrarToast = useToast();
  const navigate = useNavigate();
  const [filtros, setFiltros] = useState({ texto: '', zona: '', grupo: '', tipoCliente: '', tipoPersona: '', estado: '' });
  const [vista, setVista] = useState('lista');
  const [pagina, setPagina] = useState(1);
  const [nuevo, setNuevo] = useState(false);

  const visibles = useMemo(() => {
    const t = normalizarTexto(filtros.texto);
    return estado.clientes.filter((c) => !c.anonimizadoEn)
      .filter((c) => !t || normalizarTexto(c.nombre).includes(t) || String(c.nit).includes(t.replace(/\D/g, '') || '§'))
      .filter((c) => (!filtros.zona || c.zona === filtros.zona) && (!filtros.grupo || c.grupo === filtros.grupo)
        && (!filtros.tipoCliente || c.tipoCliente === filtros.tipoCliente) && (!filtros.tipoPersona || c.tipoPersona === filtros.tipoPersona) && (!filtros.estado || c.estado === filtros.estado))
      .sort((x, y) => x.nombre.localeCompare(y.nombre, 'es'));
  }, [estado.clientes, filtros]);

  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const pag = Math.min(pagina, paginas);
  const fila = visibles.slice((pag - 1) * POR_PAGINA, pag * POR_PAGINA);
  const tipos = estado.catalogos.tiposDocumento;
  const tipoAut = tipos.find((t) => t.nombre === TIPO_DOC_AUTORIZACION);
  const duplicados = estado.clientes.filter((c) => c.posibleDuplicadoDe && !c.anonimizadoEn);

  return (
    <>
      <div className="page-head">
        <div><h2>Clientes</h2><div className="subtitle">{visibles.length} de {estado.clientes.filter((c) => !c.anonimizadoEn).length} cliente(s)</div></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Boton variante="contorno" icono={vista === 'lista' ? MapaIcono : List} onClick={() => setVista(vista === 'lista' ? 'mapa' : 'lista')}>{vista === 'lista' ? 'Ver mapa' : 'Ver lista'}</Boton>
          <Boton icono={Plus} onClick={() => setNuevo(true)}>Nuevo cliente</Boton>
        </div>
      </div>

      {duplicados.length > 0 && (
        <div className="card" role="region" aria-label="Posibles duplicados">
          <h3>Posibles clientes duplicados</h3>
          <p className="vc-meta">Se crearon desde otro dispositivo sin conexión y coinciden en NIT y finca con otro cliente. Tú decides: no se borra nada solo.</p>
          {duplicados.map((d) => {
            const original = estado.clientes.find((c) => c.id === d.posibleDuplicadoDe);
            return (
              <div className="visit-card" key={d.id}>
                <div className="vc-info"><div className="vc-name">{d.nombre}</div><div className="vc-meta">NIT {d.nit}-{d.dv} · parece repetido de «{original?.nombre}»</div></div>
                <div className="vc-actions">
                  <Boton tamano="sm" onClick={() => { const r = a.fusionarDuplicado({ id: d.id }); r.ok ? mostrarToast.exito('Clientes fusionados') : mostrarToast.error(r.error); }}>Fusionar</Boton>
                  <Boton tamano="sm" variante="contorno" onClick={() => { a.descartarDuplicado({ id: d.id }); mostrarToast('Se conservan los dos como clientes distintos'); }}>No es duplicado</Boton>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <FiltrosClientes filtros={filtros} onCambiar={(f) => { setFiltros(f); setPagina(1); }} zonas={estado.catalogos.zonas} grupos={estado.catalogos.grupos} />

      {vista === 'mapa' ? <MapaClientes clientes={visibles} /> : visibles.length === 0 ? (
        <EstadoVacio icono={Users} titulo="No hay clientes con esos filtros" descripcion="Cambia los filtros, crea un cliente nuevo o importa tu Excel." />
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table>
              <caption className="sr-only">Lista de clientes</caption>
              <thead><tr><th>Finca / cliente</th><th>NIT</th><th>Grupo</th><th>Zona</th><th>Tipo</th><th>Estado</th><th>Documentos</th><th>Autorización</th><th>Ubic.</th></tr></thead>
              <tbody>
                {fila.map((c) => {
                  const docs = estado.documentos.filter((d) => d.clienteId === c.id);
                  const tiene = (t) => docs.some((d) => d.tipoDocumentoId === t.id);
                  const aut = tipoAut && tiene(tipoAut);
                  return (
                    <tr key={c.id} onClick={() => navigate(`/clientes/${c.id}`)} style={{ cursor: 'pointer' }}>
                      <td><Link to={`/clientes/${c.id}`} onClick={(e) => e.stopPropagation()}><strong>{c.nombre}</strong></Link><div className="vc-meta">{c.municipio}, {c.departamento}{c.tipoPersona === 'Persona natural' ? ' · persona natural' : ''}</div></td>
                      <td>{c.nit}{c.dv ? `-${c.dv}` : ''}</td>
                      <td>{c.grupo}</td><td>{c.zona}</td><td>{c.tipoCliente}</td>
                      <td><Insignia color={COLOR_ESTADO[c.estado]}>{c.estado}</Insignia></td>
                      <td title={tipos.map((t) => `${t.nombre}: ${tiene(t) ? 'cargado' : 'sin cargar'}`).join('\n')}>
                        <strong>{tipos.filter(tiene).length}/{tipos.length}</strong>
                        <div className="vc-meta">{tipos.filter((t) => !tiene(t)).length ? `Falta: ${tipos.filter((t) => !tiene(t)).map((t) => t.nombre).slice(0, 2).join(', ')}${tipos.filter((t) => !tiene(t)).length > 2 ? '…' : ''}` : 'Completos'}</div>
                      </td>
                      <td>{aut ? <Insignia color="verde" icono={ShieldCheck}>Cargada</Insignia> : <Insignia color="amarillo" icono={ShieldAlert}>Sin cargar</Insignia>}</td>
                      <td>{c.latitud != null ? <MapPin size={15} aria-label="Con ubicación" /> : <span className="vc-meta" aria-label="Sin ubicación">—</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {paginas > 1 && (
            <div className="pagination">
              <Boton tamano="sm" variante="contorno" disabled={pag === 1} onClick={() => setPagina(pag - 1)}>Anterior</Boton>
              <span>Página {pag} de {paginas}</span>
              <Boton tamano="sm" variante="contorno" disabled={pag === paginas} onClick={() => setPagina(pag + 1)}>Siguiente</Boton>
            </div>
          )}
        </div>
      )}
      {nuevo && <FormularioCliente onCerrar={() => setNuevo(false)} onGuardado={(c) => navigate(`/clientes/${c.id}`)} />}
    </>
  );
}
