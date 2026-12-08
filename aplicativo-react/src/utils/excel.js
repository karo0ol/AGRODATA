// Descarga de archivos Excel (.xlsx) y CSV con la librería xlsx (SheetJS).
import * as XLSX from 'xlsx';

export function descargarExcel(hojas, archivo) {
  const libro = XLSX.utils.book_new();
  hojas.forEach(({ nombre, filas }) => {
    const hoja = XLSX.utils.json_to_sheet(filas.length ? filas : [{ Aviso: 'Sin registros' }]);
    XLSX.utils.book_append_sheet(libro, hoja, nombre.slice(0, 31));
  });
  XLSX.writeFile(libro, archivo.endsWith('.xlsx') ? archivo : `${archivo}.xlsx`);
}

export function descargarCsv(filas, archivo) {
  const hoja = XLSX.utils.json_to_sheet(filas.length ? filas : [{ Aviso: 'Sin registros' }]);
  const csv = '\ufeff' + XLSX.utils.sheet_to_csv(hoja);       // BOM para que Excel lea bien las tildes
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = archivo.endsWith('.csv') ? archivo : `${archivo}.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Lee la primera hoja de un archivo Excel/CSV como filas {encabezado: valor}
export async function leerArchivoExcel(archivo) {
  const buffer = await archivo.arrayBuffer();
  const libro = XLSX.read(buffer, { type: 'array', cellDates: false });
  const hoja = libro.Sheets[libro.SheetNames[0]];
  return XLSX.utils.sheet_to_json(hoja, { defval: '', raw: true });
}
