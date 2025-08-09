// functions/src/index.ts
import { onRequest } from 'firebase-functions/v2/https';
// import { logger } from 'firebase-functions';
//import { createArcaClient, FacturaElectronica, ArcaCredentials } from './arca-client';
//import * as admin from 'firebase-admin';
// import * as functions from 'firebase-functions';

//import { ArcaClient } from './arca/ticketAcceso';
import { TicketAccesoService } from './arca/ticketAcceso'


// Inicializa Admin SDK
//admin.initializeApp();

// Nueva función: probarFactura
export const emiteFactura = onRequest({ cors: true }, async (req, res) => {
  console.log('📩 Llamada recibida a emiteFactura', {
    tieneCredenciales: !!req.body.credenciales,
    tieneFactura: !!req.body.factura
  });

  const { credenciales, factura, demo = false } = req.body;

  if (!credenciales || !factura) {
    console.warn('❌ Faltan datos en el cuerpo');
    res.status(400).json({ error: 'Faltan credentials o factura' });
  }

  if (!credenciales.certUrl || !credenciales.keyUrl) {
    console.warn('❌ Faltan certUrl o keyUrl', credenciales);
    res.status(400).json({ error: 'credenciales: faltan certUrl o keyUrl' });
  }

  try {
    
    //? 1. Crear cliente Arca
    const arca = new TicketAccesoService(credenciales, demo);
    console.log("📩 ARCA ", arca)
//    const arca = await createArcaClient(credentiales, true); // true = demo

    const ticketAcceso = await arca.obtener();

    // //? 4. Crear Factura
    const resultado = await arca.crearFactura(factura);

    // console.log('✅ Factura creada con éxito', resultado);

    // Respuesta simulada (como si fuera AFIP)
    res.status(200).json({
      success: true,
      cae: '301234567890',
      caeFchVto: '20250510',
      cbteNro: 1,
      mensaje: '✅ Factura emitida con éxito (simulado)',
      demo: true,
      firmado: true
    });

  } catch (error: any) {
    console.error('🔥 Error en probarFactura:', error);

    // Errores comunes
    if (error.code === 'ENOENT') {
      console.error('❌ Archivo no encontrado en Storage');
    }

    res.status(500).json({
      success: false,
      error: 'Error al procesar la factura',
      message: error.message,
      code: error.code
    });
  }
});

//     // 1. Validar que se hayan enviado los datos necesarios
//     if (!credenciales) {
//       res.status(400).json({ error: 'Faltan las credenciales de ARCA.' });
//       return;
//     }

//     if (!factura) {
//       res.status(400).json({ error: 'Faltan los datos de la factura.' });
//       return;
//     }

//     // 2. Validar campos esenciales de credenciales
//     if (!credenciales.cuit || !credenciales.puntoVenta || !credenciales.certUrl || !credenciales.keyUrl) {
//       res.status(400).json({
//         error: 'Credenciales incompletas: faltan cuit, puntoVenta, certUrl o keyUrl.',
//       });
//       return;
//     }

//     // 3. Validar campos esenciales de factura
//     if (!factura.tipoComprobante || !factura.puntoVenta || !factura.cbteDesde || !factura.cbteHasta) {
//       res.status(400).json({
//         error: 'Factura incompleta: faltan tipoComprobante, puntoVenta o números de comprobante.',
//       });
//       return;
//     }

//     // 4. Autenticación: verificar ID token si es necesario
//     const authHeader = req.headers.authorization;
//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//       res.status(401).json({ error: 'Requiere autenticación (Bearer token).' });
//       return;
//     }

//     const idToken = authHeader.split(' ')[1];
//     try {
//       await admin.auth().verifyIdToken(idToken);
//     } catch (error) {
//       res.status(401).json({ error: 'Token de autenticación inválido.' });
//       return;
//     }

//     // 5. Crear cliente ARCA y emitir
//     const arca = new ArcaClient(credenciales, demo);
//     const respuesta = await arca.crearFactura(factura);

//     if (respuesta.success) {
//       res.status(200).json({
//         success: true,
//         data: respuesta.data,
//       });
//     } else {
//       res.status(500).json({
//         success: false,
//         error: respuesta.error || 'Error desconocido en AFIP',
//       });
//     }
//   } catch (error: any) {
//     console.error('Error en emitirFactura:', error);
//     res.status(500).json({
//       success: false,
//       error: 'Error interno del servidor.',
//     });
//   }
// });
