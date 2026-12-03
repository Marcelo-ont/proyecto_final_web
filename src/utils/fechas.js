export function formatearFecha(fecha) {
  if (!fecha) return "";
  return new Date(fecha).toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" });
}

export function esDeHoy(fecha) {
  return new Date(fecha).toDateString() === new Date().toDateString();
}
