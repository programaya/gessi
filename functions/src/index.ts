// // functions/src/index.ts
// import { onRequest } from 'firebase-functions/v2/https';
// // import { logger } from 'firebase-functions';
// import { createArcaClient, FacturaElectronica, ArcaCredentials } from './arca-client';
// import * as admin from 'firebase-admin';
// // import * as functions from 'firebase-functions';



// // Inicializa Admin SDK
// admin.initializeApp();

// // Nueva función: probarFactura
// export const probarFactura = onRequest({ cors: true }, async (req, res) => {
//   console.log('📩 Llamada recibida a probarFactura', {
//     tieneCredentials: !!req.body.credentials,
//     tieneFactura: !!req.body.factura
//   });

//   const { credentials, demo = false, factura } = req.body;

//   if (!credentials || !factura) {
//     console.warn('❌ Faltan datos en el cuerpo');
//     res.status(400).json({ error: 'Faltan credentials o factura' });
//   }

//   if (!credentials.certUrl || !credentials.keyUrl) {
//     console.warn('❌ Faltan certUrl o keyUrl', credentials);
//     res.status(400).json({ error: 'credenciales: faltan certUrl o keyUrl' });
//   }

//   try {
    
//     //? 3. Crear cliente Arca
//     const arca = await createArcaClient(credentials, true); // true = demo

//     //? 4. Crear Factura
//     const resultado = await arca.crearFactura(factura);

//     console.log('✅ Factura creada con éxito', resultado);

//     // Respuesta simulada (como si fuera AFIP)
//     res.status(200).json({
//       success: true,
//       cae: '301234567890',
//       caeFchVto: '20250510',
//       cbteNro: 1,
//       mensaje: '✅ Factura emitida con éxito (simulado)',
//       demo: true,
//       firmado: true
//     });

//   } catch (error: any) {
//     console.error('🔥 Error en probarFactura:', error);

//     // Errores comunes
//     if (error.code === 'ENOENT') {
//       console.error('❌ Archivo no encontrado en Storage');
//     }

//     res.status(500).json({
//       success: false,
//       error: 'Error al procesar la factura',
//       message: error.message,
//       code: error.code
//     });
//   }
// });

// functions/src/index.ts
import { onRequest } from 'firebase-functions/v2/https';
import { createArcaClient, FacturaElectronica, ArcaCredentials } from './arca-client';
import * as admin from 'firebase-admin';
import { handleArcaError } from './error/errorHandler';
import { ArcaError } from './error/arcaError';

admin.initializeApp();

export const crearFactura = onRequest({ cors: true }, async (req, res) => {
  console.log('📩 Llamada recibida a crearFactura', {
    tieneCredentials: !!req.body.credentials,
    tieneFactura: !!req.body.factura,
  });

  const { credentials, demo = false, factura } = req.body;

  // Validaciones iniciales
  if (!credentials || !factura) {
    console.warn('❌ Faltan datos en el cuerpo');
    res.status(400).json({
      success: false,
      error: true,
      message: 'Faltan credentials o factura',
      errorCode: 'MISSING_DATA',
      demo,
    });
  }

  if (!credentials.certUrl || !credentials.keyUrl) {
    console.warn('❌ Faltan certUrl o keyUrl', credentials);
    res.status(400).json({
      success: false,
      error: true,
      message: 'Las credenciales deben incluir certUrl y keyUrl',
      errorCode: 'MISSING_CERT_OR_KEY',
      demo,
    });
  }

  try {
    // Crear cliente Arca
    const arca = await createArcaClient(credentials, true); // true = demo

    // Crear factura
    const resultado = await arca.crearFactura(factura);

    console.log('✅ Factura creada con éxito', resultado);

    // Simulación temporal (luego usarás el resultado real)
    res.status(200).json({
      success: true,
      cae: '301234567890',
      caeFchVto: '20250510',
      cbteNro: 1,
      mensaje: '✅ Factura emitida con éxito (simulado)',
      demo: true,
      firmado: true,
    });

  } catch (error: any) {
    // ✅ Usa el manejador centralizado
    if (error instanceof ArcaError) {
      handleArcaError(error, res, demo);
    } else {
      console.error('❌ Error no esperado:', error);
      handleArcaError(
        new ArcaError(
          'Error interno del servidor',
          'INTERNAL_SERVER_ERROR',
          'Error sin manejar'
        ),
        res,
        demo
      );
    }
  }
});