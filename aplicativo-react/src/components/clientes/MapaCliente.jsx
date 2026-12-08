// MapaCliente / MapaClientes: mapas con Leaflet y OpenStreetMap (M2 · SYS-FR-020 y SYS-SEC-016).
// El mapa se dibuja desde las coordenadas GUARDADAS en el cliente; las coordenadas no se envían a
// OpenStreetMap (solo pide las imágenes del mapa, así que ve la IP y la zona). Necesita internet.

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapPinOff, WifiOff } from 'lucide-react';
import { useConexion } from '../../hooks/useConexion.js';

function useMapa(puntos, alto) {
  const ref = useRef(null);
  const clave = JSON.stringify(puntos);   // el mapa solo se redibuja si cambian los puntos de verdad
  useEffect(() => {
    if (!ref.current) return undefined;
    const mapa = L.map(ref.current, { scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(mapa);
    const grupo = L.featureGroup();
    puntos.forEach((p) => {
      const m = L.circleMarker([p.latitud, p.longitud], { radius: 9, color: '#1f5f3b', fillColor: '#34a36a', fillOpacity: 0.85, weight: 2 }).addTo(grupo);
      const caja = document.createElement('div');
      const titulo = document.createElement('strong'); titulo.textContent = p.nombre; caja.appendChild(titulo);
      if (p.detalle) { const d = document.createElement('div'); d.textContent = p.detalle; caja.appendChild(d); }
      if (p.href) { const l = document.createElement('a'); l.href = p.href; l.textContent = 'Abrir ficha'; l.style.display = 'block'; caja.appendChild(l); }
      m.bindPopup(caja);
    });
    grupo.addTo(mapa);
    if (puntos.length === 1) mapa.setView([puntos[0].latitud, puntos[0].longitud], 14);
    else if (puntos.length > 1) mapa.fitBounds(grupo.getBounds().pad(0.2));
    else mapa.setView([4.57, -74.3], 6);
    setTimeout(() => mapa.invalidateSize(), 50);
    return () => mapa.remove();
  }, [clave]);   // eslint-disable-line react-hooks/exhaustive-deps
  return ref;
}

function SinConexion() {
  return <p className="vc-meta" style={{ display: 'flex', gap: 8, alignItems: 'center' }}><WifiOff size={16} aria-hidden="true" /> El mapa necesita conexión a internet. Conéctate para verlo.</p>;
}

export default function MapaCliente({ cliente }) {
  const { enLinea } = useConexion();
  const punto = cliente.latitud != null ? [{ nombre: cliente.nombre, latitud: cliente.latitud, longitud: cliente.longitud, detalle: `${cliente.municipio}, ${cliente.departamento}` }] : [];
  const ref = useMapa(punto);
  if (cliente.latitud == null) return <p className="vc-meta" style={{ display: 'flex', gap: 8, alignItems: 'center' }}><MapPinOff size={16} aria-hidden="true" /> Este cliente aún no tiene ubicación guardada. Usa «Guardar ubicación» en su ficha.</p>;
  if (!enLinea) return <SinConexion />;
  return <div ref={ref} className="mapa-clientes" style={{ height: 320 }} role="img" aria-label={`Mapa con la ubicación de ${cliente.nombre}`} />;
}

export function MapaClientes({ clientes }) {
  const { enLinea } = useConexion();
  const conUbicacion = clientes.filter((c) => c.latitud != null);
  const puntos = conUbicacion.map((c) => ({ nombre: c.nombre, latitud: c.latitud, longitud: c.longitud, detalle: `${c.municipio} · ${c.estado}`, href: `/clientes/${c.id}` }));
  const ref = useMapa(puntos);
  if (!enLinea) return <SinConexion />;
  const sin = clientes.length - conUbicacion.length;
  return (
    <>
      <p className="vc-meta" style={{ marginBottom: 8 }}>{conUbicacion.length} cliente(s) con ubicación{sin > 0 ? ` · ${sin} sin ubicación guardada (no aparecen en el mapa)` : ''}.</p>
      <div ref={ref} className="mapa-clientes" role="img" aria-label="Mapa de clientes con ubicación guardada" />
    </>
  );
}
