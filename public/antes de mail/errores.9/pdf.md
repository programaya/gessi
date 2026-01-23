¡Claro! Aquí tienes un **generador de PDF para facturas electrónicas** usando `html-pdf` (o su versión más moderna y mantenida, `puppeteer`), que es más confiable en entornos como **Cloud Functions**.

> 🔹 **Recomendación**: Usar **`puppeteer`** en lugar de `html-pdf` porque:
> - `html-pdf` está obsoleto y no funciona bien en entornos serverless.
> - `puppeteer` genera PDFs de alta calidad, con soporte para CSS moderno, imágenes y fuentes.

---

## ✅ 1. Instalar dependencias

```bash
npm install puppeteer-core
npm install @types/puppeteer-core --save-dev
```

> ⚠️ Usa `puppeteer-core` (no `puppeteer`) para evitar descargar Chromium completo (no permitido en Cloud Functions).

También necesitas un Chromium en tiempo de ejecución. Usa `chrome-aws-lambda`:

```bash
npm install chrome-aws-lambda
```

---

## ✅ 2. Servicio de Generación de PDF (`pdf.service.ts`)

```ts
// pdf.service.ts

import * as chrome from "chrome-aws-lambda";
import { FacturaElectronica } from "./modelos";
import { ArcaResponse } from "./modelos";

export class PdfService {
  static async generarPdfFactura(
    factura: FacturaElectronica,
    resultado: ArcaResponse,
    empresa: {
      nombre: string;
      cuit: string;
      direccion: string;
      iibb?: string;
      inicioActividades: string;
    }
  ): Promise<Buffer> {
    const browser = await chrome.puppeteer.launch({
      args: chrome.args,
      executablePath: await chrome.executablePath,
      headless: chrome.headless,
    });

    const page = await browser.newPage();

    const html = this.generarHtml(factura, resultado, empresa);

    await page.setContent(html, { waitUntil: "networkidle0" });
    await page.addStyleTag({
      content: `
        @media print {
          @page { margin: 0.5in; }
        }
        body { font-family: Arial, sans-serif; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .border { border: 1px solid #000; }
        .mt-2 { margin-top: 1rem; }
        .p-2 { padding: 0.5rem; }
      `,
    });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "20px",
        bottom: "20px",
        left: "20px",
        right: "20px",
      },
    });

    await browser.close();

    return pdfBuffer;
  }

  private static generarHtml(
    factura: FacturaElectronica,
    resultado: ArcaResponse,
    empresa: any
  ): string {
    const fecha = (factura.fechaComprobante ?? new Date()).toLocaleDateString("es-AR");
    const vto = resultado.caeFechaVencimiento?.toLocaleDateString("es-AR") || "-";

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
              <tr class="border">
                <th class="border p-2">Descripción</th>
                <th class="border p-2 text-right">Importe</th>
              </tr>
            </thead>
            <tbody>
              <tr class="border">
                <td class="border p-2">Venta de productos y servicios</td>
                <td class="border p-2 text-right">$${factura.importeTotal.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>

          <!-- Totales -->
          <table width="100%" class="mt-2">
            <tr>
              <td width="70%"></td>
              <td width="30%">
                <table width="100%">
                  <tr>
                    <td>Subtotal:</td>
                    <td class="text-right">$${(factura.importeTotal - (factura.importeIva ?? 0)).toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td>IVA:</td>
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

          <!-- Código de barras CAE (usar un generador online o librería como bwip-js si es crítico) -->
          <div class="text-center mt-2">
            <img src="https://barcode.tec-it.com/barcode.ashx?data=${resultado.cae}&code=Code128" alt="Código de barras CAE" width="300"/>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private static getTipoComprobante(tipo: number): string {
    const map: Record<number, string> = {
      1: "A", 2: "B", 3: "C", 6: "B", 11: "C", 51: "A", 52: "B"
    };
    return map[tipo] || "N/E";
  }

  private static getTipoDocumento(tipo: number): string {
    const map: Record<number, string> = {
      80: "CUIT", 86: "CUIT", 96: "DNI"
    };
    return map[tipo] || "DNI";
  }

  private static getCondicionIva(tipo: number): string {
    return tipo === 1 || tipo === 11 || tipo === 51 ? "Responsable Inscripto" : "No inscripto";
  }
}
```

---

## ✅ 3. Uso en Cloud Function (junto con emisión)

```ts
// functions/index.ts

import * as functions from "firebase-functions";
import { WsfeService } from "./wsfe.service";
import { ArcaService } from "./arca.service";
import { PdfService } from "./pdf.service";
import { FacturaElectronica, ArcaResponse } from "./modelos";

export const emitirFacturaYGenerarPDF = functions.https.onCall(async (data, context) => {
  const { factura, empresa, cuit, certUrl, keyUrl, pathCuenta } = data;

  const credenciales = { cuit, certUrl, keyUrl, pathCuenta };

  try {
    // 1. Emitir factura
    const arca = new ArcaService(credenciales, true);
    const wsfe = new WsfeService(arca, true);
    const resultado = await wsfe.emitir(factura);

    // 2. Generar PDF
    const pdfBuffer = await PdfService.generarPdfFactura(factura, resultado, empresa);

    // 3. Devolver resultado + PDF en base64
    return {
      success: true,
      ...resultado,
      pdfBase64: pdfBuffer.toString("base64") // Para descargar en frontend
    };

  } catch (error) {
    console.error("Error:", error);
    throw new functions.https.HttpsError(
      "internal",
      error instanceof Error ? error.message : "Error al generar factura o PDF"
    );
  }
});
```

---

## ✅ 4. En el frontend: Descargar el PDF

```ts
const callable = functions.httpsCallable("emitirFacturaYGenerarPDF");
callable({ factura, empresa, cuit, certUrl, keyUrl }).then(result => {
  const link = document.createElement("a");
  link.href = "data:application/pdf;base64," + result.data.pdfBase64;
  link.download = `factura-${result.data.puntoVenta}-${result.data.numero}.pdf`;
  link.click();
});
```

---

## ✅ Beneficios

- ✅ PDF profesional con CAE, código de barras y estilo.
- ✅ Funciona en **Cloud Functions**, gracias a `chrome-aws-lambda`.
- ✅ Personalizable: puedes agregar logos (usa `data:image/png;base64,...`), más ítems, condiciones, etc.

---

## ✅ ¿Quieres agregar?

- 🖼️ **Logo de la empresa** → Pásalo como `data:image` o URL pública.
- 📋 **Múltiples ítems** → Modifica el HTML para recorrer `factura.items[]`.
- 💾 **Guardar PDF en Firebase Storage** → Te lo puedo agregar.

¿Te interesa que lo integre todo en un ejemplo completo?