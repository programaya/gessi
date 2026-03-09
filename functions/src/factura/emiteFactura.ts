import { onRequest } from 'firebase-functions/v2/https';
import { TicketService } from './arca/ticket.Service';
import { Request, Response } from 'express';
import { WsfeService } from './arca/wsfe.service';
import * as admin from 'firebase-admin';

// Inicializar Admin SDK si no está ya hecho globalmente
// admin.initializeApp(); // Generalmente no es necesario llamarlo explícitamente en Cloud Functions si se usa el SDK correctamente.

const db = admin.firestore(); // Inicializamos la instancia de Firestore

// Extraemos FieldValue al ámbito superior para evitar posibles problemas de acceso dentro de la transacción.
const FieldValue = admin.firestore.FieldValue;

let numero_comprobante = 0; // Variable global para almacenar el número de comprobante reservado

interface FacturaSinNumero {
    puntoVenta: number;
    tipoComprobante: number;
    concepto: number;
    tipoDocumento: number;
    nroDocumento: number;
    cbteFecha: string; // AAAAMMDD
    impTotal: number;
    impTotConc: number;
    impNeto: number;
    impOpEx: number;
    impIVA: number;
    impTrib: number;
    monId: string;
    monCotiz: number;
    CondIVAReceptorId: number;
    iva?: any[]; // Ajusta el tipo según tu modelo
    // ... otros campos que no sean cbteDesde ni cbteHasta
}

interface FacturaConNumero extends FacturaSinNumero {
    cbteDesde: number;
    cbteHasta: number;
}

export const emiteFactura = onRequest(
    {
        cors: true,
        // Opciones de runtime opcionales para ajustar timeout o memoria si es necesario
        // timeoutSeconds: 540, // Hasta 9 minutos para funciones disparadas por evento
        // memory: '2GiB', // Ajustar según consumo
    },
    async (req: Request, res: Response) => {
        console.log('📩 Llamada recibida a emiteFactura');

        // Validar método HTTP
        if (req.method !== 'POST') {
            res.status(405).json({ error: 'Método no permitido' });
            return;
        }

        const { credenciales, factura: facturaSinNumero, demo = false } = req.body;

        // Validar entradas
        if (!credenciales || !facturaSinNumero) {
            console.warn('❌ Faltan datos en el cuerpo');
            res.status(400).json({ error: 'Faltan credenciales o factura' });
            return;
        }

        if (!credenciales.certUrl || !credenciales.keyUrl) {
            console.warn('❌ Faltan certUrl o keyUrl', credenciales);
            res.status(400).json({ error: 'credenciales: faltan certUrl o keyUrl' });
            return;
        }

        const { puntoVenta: ptoVta, tipoComprobante: cbteTipo } = facturaSinNumero;

        // --- PASO 1: Obtener el último número de AFIP ---
        console.log(`[AFIP] Consultando último comprobante autorizado para PtoVta ${ptoVta}, Tipo ${cbteTipo}...`);
        let ticketService: TicketService;
        let wsfeService: WsfeService;
        try {
            ticketService = new TicketService(credenciales, demo);
            wsfeService = new WsfeService(ticketService, demo);
        } catch (error) {
            console.error('[Inicialización] Error al crear servicios de AFIP:', error);
            res.status(500).json({
                success: false,
                error: 'Error Inicialización Servicios',
                message: `Error al inicializar los servicios de conexión con AFIP: ${(error as Error).message}`,
            });
            return;
        }


        let ultimoAfip: number;
        try {
            ultimoAfip = await wsfeService.consultarUltimoComprobante(ptoVta, cbteTipo);
            console.log(`[AFIP] Último número obtenido de AFIP para PtoVta ${ptoVta}, Tipo ${cbteTipo}: ${ultimoAfip}`);
        } catch (afipError) {
            console.error(`[AFIP] Error al consultar último comprobante en AFIP para PtoVta ${ptoVta}, Tipo ${cbteTipo}:`, afipError);
            res.status(500).json({
                success: false,
                error: 'Error AFIP Consulta',
                message: `Error al consultar AFIP para obtener el último número: ${(afipError as Error).message}`,
                details: (afipError as Error).stack
            });
            return;
        }

        // --- PASO 2: Incrementar la secuencia en Firestore de forma atómica ---
        console.log(`[Firestore] Intentando reservar el próximo número para PtoVta ${ptoVta}, Tipo ${cbteTipo}...`);

        // Referencia al documento de secuencia específico para este punto de venta y tipo de comprobante
        //const docSecuenciaRef = db.collection(credenciales.pathCuenta).doc('arca-tickets').collection('secuencias').doc(`${ptoVta}-${cbteTipo}`);
        const docSecuenciaPath = `${credenciales.pathCuenta}arca-numero/${ptoVta}-${cbteTipo}`;
        console.log(`[Firestore] Referencia al documento de secuencia: ${docSecuenciaPath}`);
        const docSecuenciaRef = db.doc(docSecuenciaPath);


        // Movemos la declaración de numero_comprobante aquí, dentro del try de la transacción
        //        let numero_comprobante: number;
        try {
            await db.runTransaction(async (transaction) => {
                const docSnapshot = await transaction.get(docSecuenciaRef);

                let docData: any;
                if (docSnapshot.exists) {
                    docData = docSnapshot.data();
                    console.log(`[Firestore-Tx] Documento de secuencia encontrado para ${ptoVta}-${cbteTipo}. Valor actual: ${docData.numero}`);
                } else {
                    console.log(`[Firestore-Tx] Documento de secuencia no existe para ${ptoVta}-${cbteTipo}. Se creará con valor inicial 0.`);
                    docData = { numero: 0 };
                    // Inicializamos el documento si no existe
                    transaction.set(docSecuenciaRef, {
                        numero: 0,
                        // lastUpdateFromAfip: FieldValue.serverTimestamp(),
                        // lastUpdateTimestamp: FieldValue.serverTimestamp()
                    });
                }

                const numeroActualFirestore = docData.numero || 0;
                const siguienteNumeroCalculado = Math.max(numeroActualFirestore, ultimoAfip) + 1;

                console.log(`[Firestore-Tx] Calculado siguiente número: max(${numeroActualFirestore}, ${ultimoAfip}) + 1 = ${siguienteNumeroCalculado}`);

                // Actualizar el documento con el nuevo número
                transaction.update(docSecuenciaRef, {
                    numero: siguienteNumeroCalculado,
                    // lastUpdateFromAfip: FieldValue.serverTimestamp(), // Marca de actualización desde AFIP
                    // lastUpdateTimestamp: FieldValue.serverTimestamp() // Marca de tiempo local de la operación
                });

                numero_comprobante = siguienteNumeroCalculado; // Asignamos el valor calculado dentro de la transacción
            });

            console.log(`[Firestore] ✅ Número de comprobante reservado atómicamente: ${numero_comprobante} para PtoVta ${ptoVta}, Tipo ${cbteTipo}.`);
        } catch (firestoreError) {
            console.error(`[Firestore] Error al reservar el número en la transacción para PtoVta ${ptoVta}, Tipo ${cbteTipo}:`, firestoreError);
            res.status(500).json({
                success: false,
                error: 'Error Firestore Reserva',
                message: `Error al gestionar la secuencia en Firestore: ${(firestoreError as Error).message}`,
                details: (firestoreError as Error).stack
            });
            return; // Importante: retornar aquí para evitar continuar si la reserva falló
        }

        // --- PASO 3: Emitir la factura con el número reservado ---
        // Esta parte ahora está garantizada a ejecutarse solo si numero_comprobante fue asignado correctamente
        console.log(`[Emisión] Número reservado: ${numero_comprobante}. Preparando factura para emisión.`);

        const facturaCompleta: FacturaConNumero = {
            ...facturaSinNumero,
            cbteDesde: numero_comprobante,
            cbteHasta: numero_comprobante
        };

        console.log(`[Emisión] Llamando a wsfeService.emitir para ${cbteTipo} ${ptoVta}-${facturaCompleta.cbteDesde.toString().padStart(8, '0')}...`);
        let resultado_emision;
        try {
            resultado_emision = await wsfeService.emitir(facturaCompleta);
            console.log(`[Emisión] ✅ Factura emitida exitosamente: ${cbteTipo} ${ptoVta}-${facturaCompleta.cbteDesde.toString().padStart(8, '0')}. CAE: ${resultado_emision.cae}`);

            console.log(`[Emisión] Detalles de emisión:`, resultado_emision);
            // Opcional: Aquí podrías realizar tareas posteriores a la emisión exitosa,
            // como actualizar registros en otras colecciones, enviar notificaciones, etc.
            // La actualización del número en Firestore YA SE HIZO EN EL PASO 2.

            res.status(200).json(resultado_emision);
            return; // Terminamos acá en caso de éxito
        } catch (emisionError) {
            console.error(`[Emisión] ❌ Error al emitir la factura ${cbteTipo} ${ptoVta}-${numero_comprobante}:`, emisionError);

            // Manejo de error post-emisión
            // El número YA FUE RESERVADO en Firestore. Si la emisión falla, hay un desfasaje temporal.
            // En esta estrategia, *aceptamos* que el número quedó "reservado" (y potencialmente "huérfano" si AFIP no lo reconoció).
            // Esto previene que otro proceso use el mismo número, pero puede dejar un hueco si este fallo es definitivo.
            // Si se requiere una reversión, se necesitaría una lógica adicional y compleja (ver análisis anterior).
            // Para esta implementación, asumiremos que es aceptable dejar el número incrementado si la emisión falla,
            // ya que AFIP debería rechazar duplicados si accidentalmente se intenta de nuevo con el mismo número calculado.

            // Opcional: Registrar el error de emisión en el documento de secuencia o en una colección de logs
            // try {
            //     await docSecuenciaRef.collection('errores_emision').add({
            //         numero: numero_comprobante,
            //         fecha: FieldValue.serverTimestamp(),
            //         error: (emisionError as Error).message,
            //         stack: (emisionError as Error).stack,
            //         tipoComprobante: cbteTipo,
            //         puntoVenta: ptoVta
            //     });
            // } catch (logError) {
            //     console.error(`[Historial] Advertencia: No se pudo registrar el error de emisión en Firestore:`, logError);
            //     // No es crítico, la emisión ya falló.
            // }

            res.status(500).json({
                success: false,
                error: 'Error AFIP Emisión',
                message: `Error al emitir la factura en AFIP: ${(emisionError as Error).message}`,
                details: (emisionError as Error).stack,
                // Opcional: Incluir el número que falló para contexto
                numeroFallido: numero_comprobante
            });
        }
    }
);