/** GESSI-DEV-001 — máscaras históricas de Stock: NO renumerar. */
export const FlagsTipoProducto = {
  gestionaStock:        1 << 0,  // 1
  esServicio:           1 << 1,  // 2
  esFabricado:          1 << 2,  // 4
  esMateriaPrima:       1 << 3,  // 8
  inactivo:             1 << 4,  // 16
  eanBalanza:           1 << 5,  // 32
  balanzaUnid:          1 << 6,  // 64
  pesoGr:               1 << 7,  // 128
  enDolares:            1 << 8,  // 256
  mayorista:            1 << 9,  // 512
  actualizaPrecio:      1 << 10, // 1024
  stockNegativo:        1 << 11, // 2048


  // requiereVencimiento:  1 << 12, // 4096
  // esDigital:            1 << 13, // 8192
} as const;
export type FlagTipoProductoKey = keyof typeof FlagsTipoProducto;
export type FlagsTipoProductoValue = typeof FlagsTipoProducto[FlagTipoProductoKey];
