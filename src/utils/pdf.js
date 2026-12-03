import { jsPDF } from "jspdf";
import { formatearFecha } from "./fechas";

function crearPDF(etiqueta) {
  const doc = new jsPDF({ unit: "mm", format: [100, 115] });

  doc.setDrawColor(58, 117, 208);
  doc.setLineWidth(1);
  doc.roundedRect(4, 4, 92, 107, 3, 3);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(13, 27, 76);
  doc.text("Etiqueta de producción", 10, 17);

  doc.setFontSize(10);
  doc.setTextColor(90, 90, 90);
  doc.text("LAPICERAS BIG", 10, 24, { charSpace: 1 });

  doc.setFillColor(58, 117, 208);
  doc.rect(10, 28, 16, 1.2, "F");

  const filas = [
    ["Caja:", etiqueta.caja],
    ["Piezas:", etiqueta.piezas],
    ["Producto:", etiqueta.producto],
    ["Cliente:", etiqueta.cliente],
    ["Pedido:", etiqueta.pedido],
  ];

  let y = 42;
  filas.forEach(([titulo, valor]) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(13);
    doc.setTextColor(90, 90, 90);
    doc.text(titulo, 10, y);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(13, 27, 76);
    doc.text(String(valor), 40, y);

    doc.setDrawColor(210, 210, 210);
    doc.setLineWidth(0.3);
    doc.line(10, y + 4, 90, y + 4);
    y += 12;
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text(`Folio ${etiqueta.folio}  ·  ${formatearFecha(etiqueta.fecha)}`, 10, 104);

  return doc;
}

export function verPDF(etiqueta) {
  const doc = crearPDF(etiqueta);
  window.open(doc.output("bloburl"), "_blank");
}

export function imprimirPDF(etiqueta) {
  const doc = crearPDF(etiqueta);

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.src = doc.output("bloburl");
  iframe.onload = () => iframe.contentWindow.print();

  document.body.appendChild(iframe);
}
