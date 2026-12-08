// Politica: política de tratamiento de datos personales (M1 · SYS-SEC-014 y 016). Se puede consultar en cualquier momento.

import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { VERSION_POLITICA } from '../data/catalogos.js';

const PROVEEDORES = [
  ['Supabase', 'base de datos, autenticación y almacenamiento privado de documentos (servidores en São Paulo, Brasil, fuera de Colombia).'],
  ['Servicio de correo (Gmail)', 'envía los correos de verificación y recuperación; no incluyen nombres de clientes.'],
  ['Servicios de notificaciones', 'entregan los recordatorios al dispositivo; no incluyen nombres de clientes ni de personas de contacto.'],
  ['Cloudflare Pages', 'entrega los archivos de la aplicación; ve la dirección IP de quien la abre y no recibe datos de clientes.'],
  ['OpenStreetMap', 'entrega las imágenes del mapa; ve la dirección IP y la zona que el RTC mira, y no recibe las coordenadas de los clientes.'],
];

export default function Politica() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="pagina-politica">
      <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate(-1)}><ArrowLeft size={14} /> Volver</button>
      <h1>Política de tratamiento de datos personales</h1>
      <p className="vc-meta">AgroData CRM · versión {VERSION_POLITICA} · Ley 1581 de 2012</p>

      <h2>Quién es quién</h2>
      <p><strong>Responsable del tratamiento:</strong> el representante técnico comercial (RTC) que usa la aplicación. Es quien decide qué datos de sus clientes, prospectos y personas de contacto guarda, y declara que cuenta con su autorización.</p>
      <p><strong>Encargado del tratamiento:</strong> AgroData, que guarda y procesa los datos por cuenta del RTC.</p>

      <h2>Finalidades</h2>
      <p>Gestionar la relación comercial del RTC: fichas de clientes y prospectos, visitas, oportunidades, compromisos, ventas, seguimiento, reportes e importación y exportación de su Excel. Solo se tratan los datos necesarios para esas finalidades.</p>

      <h2>Derechos del titular</h2>
      <p>Cada persona cuyos datos se guardan puede conocer, actualizar, rectificar y solicitar la supresión de sus datos. Para atender una solicitud de supresión, el RTC usa la opción <strong>«Anonimizar»</strong> en la ficha del cliente o prospecto: se eliminan sus datos personales y documentos, se vacían los textos libres asociados y solo se conservan las ventas sin datos que lo identifiquen. Los datos eliminados pueden permanecer hasta 7 días en las copias de seguridad.</p>

      <h2>Dónde se guardan los datos y quién interviene</h2>
      <p>Los datos se almacenan en servidores de Supabase en <strong>São Paulo, Brasil</strong> (fuera de Colombia). Los correos del sistema se envían desde una cuenta de <strong>Gmail</strong>. Proveedores:</p>
      <ul>{PROVEEDORES.map(([n, t]) => <li key={n}><strong>{n}:</strong> {t}</li>)}</ul>

      <h2>Responsabilidad del RTC</h2>
      <p>Subir documentos o escribir datos de personas sin su autorización es bajo la propia responsabilidad del RTC. En los campos de texto libre (notas, resultados y objetivos de visitas, descripciones y observaciones de compromisos) <strong>no escribas nombres de personas</strong>.</p>

      <h2>Seguridad de tu dispositivo</h2>
      <p>Usa el <strong>bloqueo de pantalla</strong> y activa la función <strong>«Encontrar mi dispositivo» (localizar y borrar)</strong> de Android. El cierre de sesión en todos los dispositivos revoca de inmediato las sesiones que puedan renovarse (acceso residual máximo de 5 minutos), pero <strong>no borra los datos guardados en un celular que siga sin conexión</strong>: por eso el bloqueo de pantalla y el borrado remoto son importantes si pierdes el celular.</p>

      <p style={{ marginTop: 24 }}>
        {usuario ? <Link to="/" className="btn btn-primary">Ir al panel</Link> : <Link to="/login" className="btn btn-primary">Ir a iniciar sesión</Link>}
      </p>
    </div>
  );
}
