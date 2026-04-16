Perfecto. Vamos a **modificar el `PdfService`** para soportar **múltiples ítems en la factura**, permitiendo una estructura más realista y profesional.

---

## ✅ 1. Actualización del modelo: `FacturaElectronica` con `items[]`

```ts
// modelos.ts

export interface ItemFactura {
  descripcion: string;
  cantidad?: number;
  precioUnitario: number;
  alicuotaIva?: number; // 21, 10.5, 0, etc.
  tipoIva?: number;     // AFIP: 5=21%, 4=10.5%, 3=27%, etc.
  importe?: number;     // Se calcula si no se pasa
}

export interface FacturaElectronica {
  tipoComprobante: number;
  puntoVenta: number;
  concepto: number;
  tipoDocumento: number;
  nroDocumento: number;
  importeTotal: number;
  importeGravado?: number;
  importeNoGravado?: number;
  importeIva?: number;
  moneda: string;
  cotizacion?: number;
  fechaComprobante?: Date;
  periodoFacturadoDesde?: Date;
  periodoFacturadoHasta?: Date;
  formaPago?: string;
  cae?: string;
  caeFechaVencimiento?: Date;
  cbteNumero?: number;
  items: ItemFactura[]; // ← Nueva propiedad: lista de ítems
}
```

---

## ✅ 2. Actualización del HTML del PDF: Recorrer `items[]`

Modificamos el método `generarHtml` en `PdfService` para mostrar una tabla con todos los ítems.

```ts
// pdf.service.ts (fragmento actualizado)

private static generarHtml(
  factura: FacturaElectronica,
  resultado: ArcaResponse,
  empresa: any
): string {
  const fecha = (factura.fechaComprobante ?? new Date()).toLocaleDateString("es-AR");
  const vto = resultado.caeFechaVencimiento?.toLocaleDateString("es-AR") || "-";

  // Generar filas de ítems
  const filasItems = factura.items.map(item => {
    const cantidad = item.cantidad ?? 1;
    const importe = item.importe ?? (item.precioUnitario * cantidad);
    return `
      <tr class="border">
        <td class="border p-2">${item.descripcion}</td>
        <td class="border p-2 text-right">${cantidad}</td>
        <td class="border p-2 text-right">$${item.precioUnitario.toFixed(2)}</td>
        <td class="border p-2 text-right">$${importe.toFixed(2)}</td>
      </tr>
    `;
  }).join("");

  // Fila de IVA (simplificado, puedes expandir para múltiples alicuotas)
  const alicuotaText = factura.items
    .filter(i => i.alicuotaIva)
    .map(i => `${i.alicuotaIva}%`)
    .filter((v, i, a) => a.indexOf(v) === i)
    .join(", ") || "0%";

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Factura ${factura.puntoVenta}-${resultado.numero}</title>
    </head>
    <body>
      <div style="max-width: 800px; margin: auto; border: 1px solid #ccc; padding: 20px; font-size: 12px;">
        <!-- Encabezado -->
        <table width="100%" style="border-bottom: 2px solid #000;">
          <tr>
            <td width="70%">
              <h2>FACTURA ${this.getTipoComprobante(factura.tipoComprobante)}</h2>
              <p><strong>${empresa.nombre}</strong><br>
              CUIT: ${empresa.cuit}<br>
              Domicilio: ${empresa.direccion}<br>
              Inicio de actividades: ${empresa.inicioActividades}<br>
              ${empresa.iibb ? `IIBB: ${empresa.iibb}<br>` : ""}
              </p>
            </td>
            <td width="30%" class="text-right">
              <p>
                <strong>Pto. Venta: ${factura.puntoVenta}</strong><br>
                Nro: ${resultado.numero}<br>
                Fecha: ${fecha}<br>
                CAE: ${resultado.cae}<br>
                Vto. CAE: ${vto}
              </p>
            </td>
          </tr>
        </table>

        <!-- Datos del cliente -->
        <div class="mt-2">
          <strong>Cliente:</strong> 
          ${this.getTipoDocumento(factura.tipoDocumento)}: ${factura.nroDocumento}
        </div>

        <!-- Tabla de ítems -->
        <table width="100%" class="border mt-2">
          <thead>
            <tr class="border" style="background-color: #f0f0f0;">
              <th class="border p-2" width="50%">Descripción</th>
              <th class="border p-2 text-right" width="15%">Cant.</th>
              <th class="border p-2 text-right" width="15%">P. Unit.</th>
              <th class="border p-2 text-right" width="20%">Importe</th>
            </tr>
          </thead>
          <tbody>
            ${filasItems}
          </tbody>
        </table>

        <!-- Totales -->
        <table width="100%" class="mt-2">
          <tr>
            <td width="70%"></td>
            <td width="30%">
              <table width="100%">
                ${factura.importeNoGravado && factura.importeNoGravado > 0 ? `
                <tr>
                  <td>Exento:</td>
                  <td class="text-right">$${factura.importeNoGravado.toFixed(2)}</td>
                </tr>` : ""}
                <tr>
                  <td>Gravado:</td>
                  <td class="text-right">$${(factura.importeGravado ?? 0).toFixed(2)}</td>
                </tr>
                <tr>
                  <td>IVA (${alicuotaText}):</td>
                  <td class="text-right">$${(factura.importeIva ?? 0).toFixed(2)}</td>
                </tr>
                <tr>
                  <td><strong>Total:</strong></td>
                  <td class="text-right"><strong>$${factura.importeTotal.toFixed(2)}</strong></td>
                </tr>
              </table>
            </td>
          </tr>
        </table>

        <!-- Notas -->
        <div class="mt-2">
          <p><strong>Condición de IVA:</strong> ${this.getCondicionIva(factura.tipoComprobante)}</p>
          <p><strong>CAE:</strong> ${resultado.cae}</p>
          <p><strong>Este comprobante se encuentra inscrito en el Régimen de Facturación Electrónica.</strong></p>
        </div>

        <!-- Código de barras CAE -->
        <div class="text-center mt-2">
          <img src="https://barcode.tec-it.com/barcode.ashx?data=${resultado.cae}&code=Code128" alt="Código de barras CAE" width="300"/>
        </div>
      </div>
    </body>
    </html>
  `;
}
```

---

## ✅ 3. Ejemplo de datos de entrada (frontend o prueba)

```ts
const factura = {
  tipoComprobante: 6,
  puntoVenta: 1,
  concepto: 1,
  tipoDocumento: 80,
  nroDocumento: 20123456789,
  moneda: "PES",
  importeTotal: 1506.50,
  importeGravado: 1245.00,
  importeIva: 261.45,
  fechaComprobante: new Date(),
  items: [
    {
      descripcion: "Notebook Lenovo IdeaPad",
      cantidad: 1,
      precioUnitario: 1000.00,
      alicuotaIva: 21,
      tipoIva: 5
    },
    {
      descripcion: "Mouse inalámbrico",
      cantidad: 3,
      precioUnitario: 85.00,
      alicuotaIva: 21,
      tipoIva: 5
    },
    {
      descripcion: "Servicio de configuración",
      cantidad: 1,
      precioUnitario: 200.00,
      alicuotaIva: 21,
      tipoIva: 5
    }
  ]
};

const empresa = {
  nombre: "TecnoSoluciones S.A.",
  cuit: "30-712345678-9",
  direccion: "Av. Siempreviva 1234, CABA",
  inicioActividades: "01/01/2020",
  iibb: "9-12345678-9"
};
```

---

## ✅ 4. Resultado

El PDF generado mostrará:

- ✅ Una tabla con todos los ítems.
- ✅ Cantidad, precio unitario e importe.
- ✅ Desglose claro de gravado, IVA y total.
- ✅ CAE y código de barras.

---

## ✅ Próximos pasos (si quieres)

- ✅ **Agregar logo de empresa** (base64 o URL).
- ✅ **Guardar PDF en Firebase Storage** automáticamente.
- ✅ **Enviar por email** al cliente.
- ✅ **Soportar múltiples alicuotas de IVA** (10.5%, 27%, etc.) en la tabla.

¿Quieres que agregue el **logo** y la **subida a Storage**?