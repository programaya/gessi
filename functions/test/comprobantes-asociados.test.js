// Verifica el contrato de referencias fiscales que se envía a WSFEv1.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { prepararComprobantesAsociados } = require("../lib/factura/arca/comprobantes-asociados");

test("convierte varias referencias y conserva los campos opcionales", () => {
  assert.deepEqual(prepararComprobantesAsociados([
    { tipo: 6, ptoVta: 2, nro: 12 },
    { tipo: 7, ptoVta: 3, nro: 15, Cuit: "20123456789", CbteFch: "20261122" },
  ]), { CbteAsoc: [
    { Tipo: 6, PtoVta: 2, Nro: 12 },
    { Tipo: 7, PtoVta: 3, Nro: 15, Cuit: "20123456789", CbteFch: "20261122" },
  ] });
});

test("rechaza referencias incompletas o repetidas", () => {
  const asociado = { tipo: 6, ptoVta: 2, nro: 12 };
  assert.throws(() => prepararComprobantesAsociados([asociado, asociado]), /repetidos/);
  assert.throws(() => prepararComprobantesAsociados([{ ...asociado, nro: 0 }]), /inválido/);
  assert.throws(() => prepararComprobantesAsociados([{ ...asociado, Cuit: "123" }]), /inválido/);
  assert.equal(prepararComprobantesAsociados([]), undefined);
});
