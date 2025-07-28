Claro, aquí tienes el código adaptado para ejecutarse como una **Google Cloud Function (2nd gen)** en Node.js. La principal diferencia es que envuelve la lógica existente en un manejador HTTP y utiliza `async/await` directamente en el punto de entrada.

**Cambios principales realizados:**

1.  **Estructura de Cloud Function:** Se creó una función `facturacionAfip` que sigue la firma requerida por Cloud Functions (`(req, res) => Promise<void>`).
2.  **Entrada de Datos:** Los datos necesarios (`credentials`, `demo`, `factura`) se esperan en el cuerpo (`req.body`) de la solicitud POST.
3.  **Salida de Datos:** La respuesta de AFIP se envía directamente como JSON en `res.status(200).json(resultado)`.
4.  **Manejo de Errores:** Se añadió un bloque `try...catch` para manejar errores y devolver respuestas HTTP apropiadas (200 para éxito de AFIP, 500 para errores internos).
5.  **Exportación:** La función se exporta como `facturacionAfip` para que Cloud Functions pueda encontrarla.
6.  **Importaciones:** Se mantuvieron las importaciones relativas al cliente AFIP (`./afip-client`), asumiendo que ese archivo también se incluye en el despliegue.
7.  **`package.json`:** Se incluye un ejemplo de `package.json` necesario para el despliegue.

---

### 1. `index.ts` (Punto de entrada de la Cloud Function)

```typescript
// index.ts
import { Request, Response } from '@google-cloud/functions-framework';
import { createAfipClient, FacturaElectronica, AfipCredentials, AfipResponse } from './afip-client'; // Asegúrate de que afip-client.ts esté en el mismo directorio

/**
 * Cloud Function HTTP para interactuar con AFIP.
 * Ejemplo de cuerpo de solicitud (POST):
 * {
 *   "credentials": {
 *     "certUrl": "https://ruta-a-tu-certificado.crt",
 *     "keyUrl": "https://ruta-a-tu-clave.key",
 *     "cuit": 20123456789,
 *     "puntoVenta": 1
 *   },
 *   "demo": true,
 *   "factura": {
 *     "tipoComprobante": 6,
 *     "puntoVenta": 1,
 *     "concepto": 1,
 *     "tipoDocumento": 96,
 *     "nroDocumento": 12345678,
 *     "cbteDesde": 100, // Este valor debería obtenerse dinámicamente, p.ej. getNextComprobante
 *     "cbteHasta": 100,
 *     "impTotal": 1210.00,
 *     "impTotConc": 0,
 *     "impNeto": 1000.00,
 *     "impOpEx": 0,
 *     "impIVA": 210.00,
 *     "impTrib": 0,
 *     "monId": "PES",
 *     "monCotiz": 1,
 *     "iva": [
 *       {
 *         "id": 5,
 *         "baseImp": 1000.00,
 *         "importe": 210.00
 *       }
 *     ]
 *   }
 * }
 */
export const facturacionAfip = async (req: Request, res: Response): Promise<void> => {
  res.set('Access-Control-Allow-Origin', '*'); // Considera restringir esto en producción
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    // Responder a la solicitud de preflight CORS
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).send('Método no permitido. Usa POST.');
    return;
  }

  try {
    const { credentials, demo = false, factura, action = 'crearFactura' } = req.body;

    if (!credentials || !factura) {
      res.status(400).json({ error: 'Faltan credenciales o datos de factura en el cuerpo de la solicitud.' });
      return;
    }

    // Validar campos críticos de credenciales
    if (!credentials.certUrl || !credentials.keyUrl || !credentials.cuit || !credentials.puntoVenta) {
        res.status(400).json({ error: 'Credenciales incompletas. Se requieren certUrl, keyUrl, cuit y puntoVenta.' });
        return;
    }

    const afip = await createAfipClient(credentials, demo);

    let resultado: AfipResponse;

    switch (action) {
        case 'crearFactura':
            resultado = await afip.crearFactura(factura as FacturaElectronica);
            break;
        case 'consultarComprobante':
             // Asegúrate de que factura tenga cbteTipo, puntoVenta y cbteNro
             if (factura.tipoComprobante === undefined || factura.puntoVenta === undefined || factura.cbteDesde === undefined) {
                 res.status(400).json({ error: 'Para consultar, se requieren tipoComprobante, puntoVenta y cbteDesde (número) en factura.' });
                 return;
             }
            resultado = await afip.consultarComprobante(factura.tipoComprobante, factura.puntoVenta, factura.cbteDesde);
            break;
        case 'getUltimoComprobante':
             if (factura.tipoComprobante === undefined || factura.puntoVenta === undefined) {
                 res.status(400).json({ error: 'Para obtener último comprobante, se requieren tipoComprobante y puntoVenta en factura.' });
                 return;
             }
            resultado = await afip.getUltimoComprobante(factura.tipoComprobante, factura.puntoVenta);
            break;
        case 'getPuntosVenta':
            resultado = await afip.getPuntosVenta();
            break;
        case 'getTiposComprobante':
            resultado = await afip.getTiposComprobante();
            break;
        case 'getTiposDocumento':
            resultado = await afip.getTiposDocumento();
            break;
        case 'getTiposConcepto':
            resultado = await afip.getTiposConcepto();
            break;
        case 'getTiposMoneda':
            resultado = await afip.getTiposMoneda();
            break;
        case 'getTiposIVA':
            resultado = await afip.getTiposIVA();
            break;
        case 'getTiposTributo':
            resultado = await afip.getTiposTributo();
            break;
        case 'getNextComprobante':
             if (factura.tipoComprobante === undefined || factura.puntoVenta === undefined) {
                 res.status(400).json({ error: 'Para obtener próximo comprobante, se requieren tipoComprobante y puntoVenta en factura.' });
                 return;
             }
            try {
                const nextNumber = await afip.getNextComprobante(factura.tipoComprobante, factura.puntoVenta);
                resultado = { success: true, data: { nextNumber } };
            } catch (err: any) {
                resultado = { success: false, error: err.message || 'Error al obtener próximo número' };
            }
            break;
        default:
            res.status(400).json({ error: `Acción no reconocida: ${action}. Usa 'crearFactura', 'consultarComprobante', 'getUltimoComprobante', 'getNextComprobante', 'getPuntosVenta', 'getTiposComprobante', 'getTiposDocumento', 'getTiposConcepto', 'getTiposMoneda', 'getTiposIVA', 'getTiposTributo'.` });
            return;
    }


    if (resultado.success) {
      res.status(200).json(resultado);
    } else {
      // Aunque AFIP haya devuelto un error, técnicamente la Cloud Function funcionó
      res.status(200).json(resultado); // O puedes usar 400/500 basado en el tipo de error de AFIP si lo prefieres
    }
  } catch (error: any) {
    console.error('Error interno en Cloud Function:', error);
    res.status(500).json({ error: 'Error interno del servidor', message: error.message });
  }
};

```

---

### 2. `afip-client.ts` (Tu archivo original, sin cambios)

Debes incluir tu archivo `afip-client.ts` exactamente como lo proporcionaste en el mismo directorio que `index.ts`.

---

### 3. `package.json` (Necesario para el despliegue)

```json
{
  "name": "afip-cloud-function",
  "version": "1.0.0",
  "description": "Cloud Function para interactuar con AFIP",
  "main": "index.js",
  "scripts": {
    "build": "tsc",
    "start": "functions-framework --target=facturacionAfip"
  },
  "dependencies": {
    "@google-cloud/functions-framework": "^3.0.0",
    "soap": "^1.0.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0"
  }
}
```

---

### 4. `tsconfig.json` (Configuración de TypeScript)

```json
{
  "compilerOptions": {
    "target": "es2016",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": ".",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["index.ts", "afip-client.ts"],
  "exclude": ["node_modules"]
}
```

---

### Instrucciones para Desplegar

1.  **Preparar Archivos:** Coloca `index.ts`, `afip-client.ts`, `package.json`, y `tsconfig.json` en una carpeta, por ejemplo, `afip-function`.
2.  **Instalar Dependencias y Compilar:**
    ```bash
    cd afip-function
    npm install
    npm run build
    ```
    Esto generará archivos `.js` en la carpeta `dist`.
3.  **Desplegar con `gcloud`:** Asegúrate de tener instalada la [CLI de `gcloud`](https://cloud.google.com/sdk/docs/install) y haber iniciado sesión (`gcloud auth login`).

    ```bash
    gcloud functions deploy facturacionAfip \
      --gen2 \
      --runtime nodejs20 \
      --trigger-http \
      --entry-point facturacionAfip \
      --source . \
      --allow-unauthenticated # Considera usar --no-allow-unauthenticated y autenticación en producción
    ```
    *Nota:* `--source .` despliega el directorio actual. Asegúrate de que `dist/`, `package.json`, etc., estén presentes o ajusta la ruta.

---

### Cómo Usarlo (Ejemplo con `curl`)

Obtener el `TRIGGER_URL` después del despliegue.

```bash
curl -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "credentials": {
      "certUrl": "https://ruta-a-tu-certificado.crt",
      "keyUrl": "https://ruta-a-tu-clave.key",
      "cuit": 20123456789,
      "puntoVenta": 1
    },
    "demo": true,
    "action": "getNextComprobante", // O "crearFactura", "consultarComprobante", etc.
    "factura": {
      "tipoComprobante": 6,
      "puntoVenta": 1
    }
  }' \
  YOUR_TRIGGER_URL
```

Este código convierte tu cliente AFIP en una API reutilizable accesible mediante HTTP, ideal para integrarlo en aplicaciones o automatizar procesos de facturación.