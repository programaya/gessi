// functions/src/index.ts
import { onRequest } from 'firebase-functions/v2/https';
import { logger } from 'firebase-functions';
import { createArcaClient, FacturaElectronica, ArcaCredentials } from './arca-client';

// Interfaz para la solicitud
interface ArcaRequest {
  credentials: ArcaCredentials;
  demo?: boolean;
  factura: FacturaElectronica;
}

// Cloud Function HTTP
export const facturacionArca = onRequest(
  { cors: true }, // Habilita CORS para llamadas desde Angular
  async (req, res) => {

    try {

      const { credentials, demo = false, factura } = req.body as ArcaRequest;

      console.log("credentials", credentials)
      console.log("demo", demo)
      console.log("factura", factura)

      // if (!credentials || !factura) {
      //   res.status(400).send({ error: 'Faltan credenciales o datos de factura.' });
      //   return;
      // }

      // const arca = await createArcaClient(credentials, demo);
      // const resultado = await arca.crearFactura(factura);

      const resultado = { error: 'prueba'}

      res.status(200).send(resultado);

    } catch (error: any) {
      logger.error('Error en Cloud Function:', error);
      res.status(500).send({ error: 'Error interno del servidor', message: error.message });
    }
  }
);

