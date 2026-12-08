// menu.js: lista de pantallas del menú. La usan Sidebar (escritorio) y NavegacionMovil (celular),
// así que si agregas una pantalla nueva, la agregas SOLO aquí.
// Cada grupo: { titulo, items: [{ ruta, texto, corto?, icono }] }

import {
  LayoutDashboard, Users, UserPlus, CalendarDays, BellRing, ListChecks,
  Target, Handshake, Package, ShoppingCart, BarChart3, FileSpreadsheet, ScrollText, ShieldCheck,
} from 'lucide-react';

export const GRUPOS_MENU = [
  { titulo: 'INICIO', items: [{ ruta: '/', texto: 'Panel', icono: LayoutDashboard }] },
  { titulo: 'CLIENTES', items: [
    { ruta: '/clientes', texto: 'Clientes', icono: Users },
    { ruta: '/prospectos', texto: 'Prospectos', icono: UserPlus },
  ] },
  { titulo: 'ACTIVIDAD', items: [
    { ruta: '/agenda', texto: 'Agenda', icono: CalendarDays },
    { ruta: '/alertas', texto: 'Alertas', icono: BellRing },
    { ruta: '/seguimiento', texto: 'Seguimiento', icono: ListChecks },
  ] },
  { titulo: 'VENTAS', items: [
    { ruta: '/oportunidades', texto: 'Oportunidades', corto: 'Oportun.', icono: Target },
    { ruta: '/compromisos', texto: 'Compromisos', corto: 'Compromisos', icono: Handshake },
    { ruta: '/catalogo', texto: 'Catálogo', icono: Package },
    { ruta: '/ventas', texto: 'Ventas', icono: ShoppingCart },
  ] },
  { titulo: 'DATOS', items: [
    { ruta: '/reportes', texto: 'Reportes', icono: BarChart3 },
    { ruta: '/importar-exportar', texto: 'Importar / Exportar', corto: 'Importar', icono: FileSpreadsheet },
    { ruta: '/auditoria', texto: 'Auditoría', icono: ScrollText },
    { ruta: '/politica', texto: 'Política de datos', corto: 'Política', icono: ShieldCheck },
  ] },
];
