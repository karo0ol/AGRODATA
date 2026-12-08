# AgroData CRM — front React actualizado al SyRS v4.1

## Cómo correrlo
```bash
npm install
npm run dev        # desarrollo  → http://localhost:5173
npm run build      # producción (genera la PWA instalable)
npm test           # 74 pruebas unitarias (lógica de negocio, criterios de verificación del SyRS)
```
**Cuenta de prueba:** `demo@agrodata.co` / `AgroData2026` (la contraseña ahora tiene 12 caracteres: el SyRS pide mínimo 10).
Los datos de ejemplo salen de tu `DML`, con las fechas desplazadas para que «hoy» siempre tenga visitas para mañana, controles por vencer, etc.
En **Perfil → Herramientas de demostración** hay botones para simular otro dispositivo (duplicado, visita en conflicto, edición en conflicto) y una restauración de copia.
El botón «En línea» de la barra superior simula perder/recuperar la conexión.

## Qué estaba mal y qué cambió
**Problema de fondo:** cada página guardaba su propia copia de los datos (el Panel y el Header leían datos fijos; un cliente creado en una pantalla no existía en otra).
Ahora hay **un solo almacén** (`src/store`, `src/context/DatosContext.jsx`) con la forma de tu DDL, guardado en IndexedDB del dispositivo (funciona sin conexión).
La lógica vive en `src/dominio` (funciones puras, probadas) y las pantallas solo la muestran.

| Módulo | Cambios principales (requisito) |
|---|---|
| **M1 Cuenta** | Contraseña ≥10 con letras y números (SEC-003) · aceptar política + declaración, con fecha y versión (FR-001, SEC-014) · enlaces de 1 h, un solo uso, reenvío cada 60 s (FR-118, SEC-005) · sesión de 1 h de inactividad solo con conexión (FR-005) · revalidar al reconectar (FR-006) · cerrar sesión con pendientes: advierte (FR-120) · cerrar en todos los dispositivos (FR-121) · cambio de correo con confirmación y de contraseña que revoca sesiones (FR-094..096) · página de **Auditoría** (FR-144) y de **Política de datos** (SEC-016) · hash con sal de la contraseña (SEC-011) |
| **M2 Clientes** | Ficha con finca, NIT + DV validado (algoritmo DIAN), tipo de persona, grupo, zona, depto./municipio (catálogo DIVIPOLA), unidad de negocio, B2B/B2C, target, cultivos (FR-008, 135) · estado Nuevo/Activo/Inactivo que cambia solo con la 1.ª venta o visita (FR-012) · zona propuesta por municipio (FR-146) · listas con «agregar» (FR-009) · sin casilla de autorización: indicador desde el documento (FR-136) · documentos **por tipo**, 1 por tipo, «Documento N», nota, compresión de fotos, 5 MB (FR-014..019) · estado de uso por presentación + «aplicar a todas» (FR-087, 097, 125) · controles a 3 y 6 meses (FR-056) · GPS offline, mapa Leaflet/OSM (FR-020, 092, 093) · **anonimizar** en lugar de borrar (FR-111, 122, 152..154) · prospectos con duplicados, contactos, seguimientos, visitas y conversión (FR-021..025, 150, 158, 159) |
| **M3 Agenda** | Semanas ISO 8601 con **semana 53** (FR-027) · estados programada/realizada/cancelada/reprogramada/**sin registrar** automático (FR-155) · reglas: fecha pasada, misma hora (bloqueo), <60 min, otro cliente, congreso/vacaciones, mismo día sin hora (FR-104..108, 142) · resultado único y editable con «modificado el…» (FR-109, 110) · 5 resultados nuevos y «sin intención» que actualiza solo las oportunidades elegidas (FR-029, 127) · próxima actividad desde el resultado (FR-030) · visitas a prospectos (FR-132) · congresos/vacaciones (FR-098) · recordatorios 1 día antes y permiso de notificaciones sin nombres de clientes (FR-032, 151, SEC-021) · calendario con 6 tipos y 3 meses sin conexión (FR-081..085) |
| **M4 Oportunidades/compromisos** | **Se eliminó el embudo** Nueva→En contacto→En negociación: ahora 4 estados (FR-035) · «convertida en venta» ya **no crea una venta** (FR-036) · «Cerrar venta» pasó a Ventas (FR-051) · 6 tipos de compromiso con producto obligatorio/no/opcional según tipo (FR-038) · fecha o solo semana (FR-040) · seguimiento vinculado (FR-039) · % de cumplimiento con «Sin datos» (FR-041) · edición (FR-149) |
| **M5 Catálogo/ventas** | Presentaciones con contenido y unidad litro/kg/metro (FR-044, 160) · precio editable sin conexión y ofrecer valorar ventas «sin valor» (FR-047, 074) · el precio de la venta ya no es editable a mano · **editar y anular** ventas (FR-147) · totales por unidad sin mezclar (FR-061) · año en curso sin conexión (FR-050, 052) · botón anti doble envío (FR-113) |
| **M6 Seguimiento** | Frecuencia calculada + ajustada a mano, tolerancia 20 % configurable, lista «sin frecuencia», patrón «por meses» con pronóstico del año anterior y compras proyectadas, filtro por mes de compra, controles 3/6 meses (FR-052..059, 137..139, 162) |
| **M7 Panel/reportes/Excel** | Panel con los 5 elementos pedidos · reportes: por cliente, **por zona y semana**, más vendidos, uso de productos con «crear oportunidad», potencial vs efectivo, visitas por cliente · **importación reescrita**: encabezados normalizados, DV/NIT, municipio y zona (FR-088), finca vacía, estados de uso duplicados, texto repetido = congreso/vacaciones, año de las semanas, visitas sin hora, ventas con llave y diferencias, reimportar sin duplicar, decisiones antes de confirmar · exportación incluida la versión re-importable (FR-091) |
| **M8 Sin conexión** | PWA (manifest + service worker + íconos) · cola de pendientes con UUID · sincronización automática · «posible duplicado» (fusionar/no es duplicado) y visitas «con conflicto» · historial de conflictos con restaurar (FR-117, 123, 124) · frecuencia/patrón se actualizan solo con conexión (FR-157) |

## Decisiones y supuestos que debes revisar
1. **Encabezados del Excel.** El SyRS nombra NIT, FINCA, CIUDAD, ZONA, GRUPO/INDEPENDIENTE, ESTADO, OPORTUNIDAD, las 3 variantes de compromiso, RESULTADO DE LA ACTIVIDAD, SEMANA N, FECHA VENTA y CANT VENTA. **PRODUCTO, PRESENTACION, DV, V/R UNITARIO y VALOR TOTAL los supuse.** Si tu Excel los llama distinto, cambia solo el objeto `COLUMNAS` en `src/dominio/importacion.js`. También supuse que «SEMANA N» trae la **fecha** de la actividad.
2. **DIVIPOLA parcial.** `src/data/divipola.js` trae los 33 departamentos con su código oficial y ~300 municipios (sin código de municipio). Reemplaza `MUNICIPIOS_POR_DEPARTAMENTO` con el listado completo del DANE; nada más cambia.
3. **Lo que un front no puede hacer** (queda para el backend Supabase): límite de intentos de login por IP (SEC-004), correos reales y enlaces reales, notificaciones push con la app cerrada (Edge Function + Web Push; el front ya trae el `push` handler y las notificaciones locales), TLS, cifrado y copias de seguridad (SEC-006..010), almacenamiento privado de documentos con URLs firmadas, retención de 7 días de la anonimización y cálculo real en servidor (hoy lo simula `recalcularDerivados`, ejecutándolo solo con conexión). Las cuentas y la sesión se simulan en el dispositivo.
4. **Importados:** entran como B2B / Mediano (el Excel no trae esos datos) y se completan en la ficha.
5. **Importar, exportar, reportes por período, auditoría, mapa y documentos requieren conexión** (FR-079). Si prefieres que exportar funcione sin conexión, es un cambio de una línea en `ImportarExportar.jsx`.

## Hallazgos en tu DDL / DML
- **El DDL es MySQL**, pero el SyRS (SW-DC-006/011) pide Supabase = **PostgreSQL**: habrá que portarlo (`AUTO_INCREMENT`, tipos, `ENGINE`).
- **Los DV del DML no son válidos** según el algoritmo de la DIAN (ninguno de los 13 coincide). Con la validación de FR-134 todos esos clientes saldrían «con error» al reimportar. En la semilla del front usé DV calculados.
- El DML trae **compromisos con producto en tipos que no lo llevan** («Condiciones de entrega» y «Apoyo en marketing»), lo que contradice FR-038; en la semilla los dejé sin producto.
- Los controles de 3 meses seguían sin tener fecha-límite para marcarse «sin registrar»: los dejé siempre como «Programada» (vencidos), como pide FR-056.

## Estructura
```
src/dominio/   reglas puras y probadas (seguimiento, visitas, recordatorios, ventas, importación, anonimización…)
src/store/     mutaciones (cada acción valida, aplica reglas y encola pendientes) + datos de ejemplo
src/context/   Auth · Conexión · Datos · Toast
src/pages/     una pantalla por ruta           src/components/  piezas reutilizables
public/        manifest.webmanifest, sw.js, íconos
```
