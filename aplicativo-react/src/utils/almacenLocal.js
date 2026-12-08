// Almacenamiento local del dispositivo (SW-DC-006). Usa IndexedDB porque guarda mucho más que
// localStorage (SYS-PE-007: 400 clientes y miles de ventas) y permite guardar los archivos de los
// documentos fuera de los datos (SW-DC-002). Si IndexedDB no existe, cae a localStorage.

const BD = 'agrodata';
let promesa = null;

function abrir() {
  if (promesa) return promesa;
  promesa = new Promise((resolver, rechazar) => {
    if (typeof indexedDB === 'undefined') return rechazar(new Error('sin indexedDB'));
    const req = indexedDB.open(BD, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore('kv');
      req.result.createObjectStore('archivos');
    };
    req.onsuccess = () => resolver(req.result);
    req.onerror = () => rechazar(req.error);
  });
  return promesa;
}

const operar = (almacen, modo, accion) =>
  abrir().then((db) => new Promise((resolver, rechazar) => {
    const tx = db.transaction(almacen, modo);
    const r = accion(tx.objectStore(almacen));
    tx.oncomplete = () => resolver(r?.result);
    tx.onerror = () => rechazar(tx.error);
  }));

export async function leerDatos(clave) {
  try { return (await operar('kv', 'readonly', (s) => s.get(clave))) ?? null; }
  catch { try { return JSON.parse(localStorage.getItem(`agrodata:${clave}`)); } catch { return null; } }
}
export async function guardarDatos(clave, valor) {
  try { await operar('kv', 'readwrite', (s) => s.put(valor, clave)); }
  catch { try { localStorage.setItem(`agrodata:${clave}`, JSON.stringify(valor)); } catch { /* sin espacio */ } }
}
export async function borrarDatos(clave) {
  try { await operar('kv', 'readwrite', (s) => s.delete(clave)); } catch { localStorage.removeItem(`agrodata:${clave}`); }
}

// Archivos de los documentos (el archivo NO va en los datos: solo su referencia, SW-DC-002)
export const guardarArchivo = (id, blob) => operar('archivos', 'readwrite', (s) => s.put(blob, id));
export const borrarArchivo = (id) => operar('archivos', 'readwrite', (s) => s.delete(id)).catch(() => {});
export const leerArchivo = (id) => operar('archivos', 'readonly', (s) => s.get(id)).catch(() => null);
