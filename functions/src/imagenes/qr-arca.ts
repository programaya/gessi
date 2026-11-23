/** Construye el contenido del QR fiscal conforme al formato publicado por ARCA. */

/** Convierte la fecha fiscal a formato civil y rechaza fechas inexistentes. */
export function fechaQrArca(fecha: string): string {
  const valor = String(fecha).replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) throw new Error("Fecha fiscal inválida para el QR.");
  const [anio, mes, dia] = valor.split("-").map(Number);
  const fechaValidada = new Date(Date.UTC(anio, mes - 1, dia));
  if (fechaValidada.getUTCFullYear() !== anio || fechaValidada.getUTCMonth() !== mes - 1 || fechaValidada.getUTCDate() !== dia) {
    throw new Error("Fecha fiscal inválida para el QR.");
  }
  return valor;
}

/** Codifica el JSON fiscal como parámetro de la URL de consulta de ARCA. */
export function urlQrArca(datos: object): string {
  const base64 = Buffer.from(JSON.stringify(datos), "utf8").toString("base64");
  return `https://www.arca.gob.ar/fe/qr/?p=${encodeURIComponent(base64)}`;
}
