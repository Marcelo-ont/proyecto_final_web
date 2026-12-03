import * as XLSX from "xlsx";

export function descargarExcel(nombreArchivo, hojas) {
  const libro = XLSX.utils.book_new();

  Object.entries(hojas).forEach(([titulo, filas]) => {
    const hoja = XLSX.utils.json_to_sheet(filas);
    XLSX.utils.book_append_sheet(libro, hoja, titulo);
  });

  XLSX.writeFile(libro, nombreArchivo);
}

export async function leerArchivo(archivo) {
  const esCSV = archivo.name.toLowerCase().endsWith(".csv");

  const libro = esCSV
    ? XLSX.read(await archivo.text(), { type: "string", raw: true })
    : XLSX.read(await archivo.arrayBuffer(), { cellDates: true });

  const hoja = libro.Sheets[libro.SheetNames[0]];
  return XLSX.utils.sheet_to_json(hoja, { defval: "" });
}
