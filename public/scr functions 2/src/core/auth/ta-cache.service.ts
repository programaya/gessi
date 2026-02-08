// functions/src/core/auth/ta-cache.service.ts
import * as admin from 'firebase-admin';
import { TicketAcceso } from './wsaa.service';
import { ArcaError } from '../errors/arca-error';

/**
 * Servicio para gestionar la caché de Tickets de Acceso (TA) en Firestore
 */
export class TACacheService {
    private readonly db = admin.firestore();

    /**
     * Obtiene un TA vigente desde Firestore
     * @param cuit CUIT del contribuyente
     * @param service Nombre del servicio AFIP (ej: 'wsfe', 'ws_sr_padron_a13')
     * @returns TA vigente o null si no existe/expiró
     */
    async obtener(cuit: string, service: string): Promise<TicketAcceso | null> {
        try {
            const cuitLimpio = cuit.replace(/-/g, '');

            const snapshot = await this.db
                .collection(`arca-tickets-${service}`)
                .where('cuit', '==', cuitLimpio)
                .where('servicio', '==', service)
                .orderBy('createdAt', 'desc')
                .limit(1)
                .get();

            if (snapshot.empty) {
                console.log(`📭 [TACache] No hay TA en caché para ${service}`);
                return null;
            }

            const doc = snapshot.docs[0].data() as any;
            const ahora = Date.now();

            // Verificar vigencia con margen de seguridad (10 minutos antes de expirar)
            if (doc.expirationTime && doc.expirationTime.toDate().getTime() - 600000 > ahora) {
                console.log(`✅ [TACache] TA vigente encontrado para ${service}`);
                return {
                    token: doc.token,
                    sign: doc.sign,
                    expirationTime: doc.expirationTime.toDate()
                };
            } else {
                console.log(`⏰ [TACache] TA expirado o por expirar para ${service}`);
                await snapshot.docs[0].ref.delete();
                return null;
            }
        } catch (error) {
            console.error(`❌ [TACache] Error al obtener TA de caché:`, error);
            return null;
        }
    }

    /**
     * Guarda un TA en Firestore
     * @param cuit CUIT del contribuyente
     * @param service Nombre del servicio AFIP
     * @param ta Ticket de Acceso a guardar
     */
    async guardar(cuit: string, service: string, ta: TicketAcceso): Promise<void> {
        try {
            const cuitLimpio = cuit.replace(/-/g, '');

            await this.db.collection(`arca-tickets-${service}`).add({
                cuit: cuitLimpio,
                servicio: service,
                token: ta.token,
                sign: ta.sign,
                expirationTime: ta.expirationTime,
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            });

            console.log(`💾 [TACache] TA guardado en caché para ${service}`);
        } catch (error) {
            console.error(`❌ [TACache] Error al guardar TA en caché:`, error);
            // No lanzar error - la operación puede continuar sin caché
            throw new ArcaError(
                'Error al guardar TA en caché',
                'CACHE_SAVE_ERROR',
                error instanceof Error ? error.message : String(error)
            );
        }
    }

    /**
     * Elimina un TA específico de la caché
     * @param cuit CUIT del contribuyente
     * @param service Nombre del servicio AFIP
     * @param docId ID del documento en Firestore
     */
    async eliminar(cuit: string, service: string, docId: string): Promise<void> {
        try {
            const cuitLimpio = cuit.replace(/-/g, '');

            const docRef = this.db.collection(`arca-tickets-${service}`).doc(docId);
            const doc = await docRef.get();

            if (doc.exists && doc.data()?.cuit === cuitLimpio) {
                await docRef.delete();
                console.log(`🗑️ [TACache] TA eliminado de caché para ${service}`);
            }
        } catch (error) {
            console.error(`❌ [TACache] Error al eliminar TA de caché:`, error);
        }
    }

    /**
     * Limpia todos los TA expirados de un servicio
     * @param service Nombre del servicio AFIP
     */
    async limpiarExpirados(service: string): Promise<number> {
        try {
            const ahora = new Date();
            const snapshot = await this.db
                .collection(`arca-tickets-${service}`)
                .where('expirationTime', '<=', ahora)
                .get();

            const batch = this.db.batch();
            snapshot.docs.forEach(doc => {
                batch.delete(doc.ref);
            });

            await batch.commit();

            const eliminados = snapshot.size;
            console.log(`🗑️ [TACache] ${eliminados} TA expirados eliminados para ${service}`);

            return eliminados;
        } catch (error) {
            console.error(`❌ [TACache] Error al limpiar TA expirados:`, error);
            return 0;
        }
    }

    /**
     * Limpia TODOS los TA de un servicio (útil para reiniciar)
     * @param service Nombre del servicio AFIP
     */
    async limpiarTodo(service: string): Promise<number> {
        try {
            const snapshot = await this.db.collection(`arca-tickets-${service}`).get();

            const batch = this.db.batch();
            snapshot.docs.forEach(doc => {
                batch.delete(doc.ref);
            });

            await batch.commit();

            const eliminados = snapshot.size;
            console.log(`🗑️ [TACache] ${eliminados} TA eliminados para ${service}`);

            return eliminados;
        } catch (error) {
            console.error(`❌ [TACache] Error al limpiar todos los TA:`, error);
            return 0;
        }
    }
}