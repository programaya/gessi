import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ArcaError } from '../core/models/arca-error.model';

/**
 * Tipos de documento soportados por AFIP
 */
export const TIPOS_DOCUMENTO = {
    CUIT: 80,
    CUIL: 86,
    CDI: 87,
    LE: 89,
    LC: 90,
    CI_EXTRANJERA: 91,
    DNI: 96
} as const;

export type TipoDocumento = typeof TIPOS_DOCUMENTO[keyof typeof TIPOS_DOCUMENTO];

/**
 * Datos fiscales COMPLETOS del Padrón A13
 */
export interface DatosFiscales {
    // Identificación
    idPersona?: string | null;
    tipoPersona: string; // "FISICA" | "JURIDICA"
    tipoClave?: string | null; // "CUIT" | "CUIL" | "CDI" | "DNI"
    numeroDocumento: string;

    // Nombre/Razón Social
    apellido?: string | null;
    nombre?: string | null;
    razonSocial?: string | null;

    // Estado y fechas
    estadoClave: string; // "ACTIVO" | "INACTIVO" | "BLOQUEADO"
    fechaInicioActividades?: Date | null;
    fechaCierre?: Date | null;

    // Condición tributaria
    condicionIVA?: string | null;
    tipoContribuyente?: string | null;

    // Domicilio fiscal COMPLETO
    domicilioFiscal?: {
        tipoDomicilio?: string | null;
        direccion?: string | null;
        localidad?: string | null;
        codPostal?: string | null;
        provincia?: string | null;
        pais?: string | null;
        departamento?: string | null;
        codLocalidad?: string | null;
    } | null;

    // Actividades económicas
    actividades?: Array<{
        codigo?: string | null;
        descripcion?: string | null;
        orden?: number | null;
        periodoDesde?: Date | null;
        periodoHasta?: Date | null;
    }>;

    // Impuestos
    impuestos?: Array<{
        codigo?: string | null;
        descripcion?: string | null;
        periodoDesde?: Date | null;
        periodoHasta?: Date | null;
    }>;
}

/**
 * Solicitud para consultar Padrón A13
 */
export interface SolicitudConsultaPadron {
    tipoDocumento: TipoDocumento;
    nroDocumento: string;
}

/**
 * Respuesta del servicio Padrón A13
 */
export interface RespuestaConsultaPadron {
    success: boolean;
    datosFiscales?: DatosFiscales | null;
    error?: string | null;
    details?: string | null;
}

@Injectable({
    providedIn: 'root'
})
export class PadronService {
    private readonly API_URL = '/api/padron/consulta'; // Ajustar según tu configuración

    constructor(private http: HttpClient) { }

    /**
     * Consulta datos fiscales por CUIT
     * @param cuit CUIT del contribuyente (con o sin guiones)
     * @returns Observable con los datos fiscales
     */
    consultarPorCUIT(cuit: string): Observable<DatosFiscales> {
        // Normalizar CUIT: eliminar guiones y validar formato
        const cuitLimpio = cuit.replace(/[-.]/g, '');

        if (!this.validarCUIT(cuitLimpio)) {
            return throwError(() => new Error('Formato de CUIT inválido. Debe tener 11 dígitos.'));
        }

        const solicitud: SolicitudConsultaPadron = {
            tipoDocumento: TIPOS_DOCUMENTO.CUIT,
            nroDocumento: cuitLimpio
        };

        return this.consultar(solicitud);
    }

    /**
     * Consulta datos fiscales por DNI
     * @param dni DNI del contribuyente
     * @returns Observable con los datos fiscales
     */
    consultarPorDNI(dni: string): Observable<DatosFiscales> {
        // Normalizar DNI: eliminar puntos y validar formato
        const dniLimpio = dni.replace(/[.]/g, '');

        if (!this.validarDNI(dniLimpio)) {
            return throwError(() => new Error('Formato de DNI inválido. Debe tener entre 7 y 8 dígitos.'));
        }

        const solicitud: SolicitudConsultaPadron = {
            tipoDocumento: TIPOS_DOCUMENTO.DNI,
            nroDocumento: dniLimpio
        };

        return this.consultar(solicitud);
    }

    /**
     * Consulta datos fiscales por tipo y número de documento
     * @param tipoDocumento Tipo de documento (CUIT, DNI, etc.)
     * @param nroDocumento Número de documento
     * @returns Observable con los datos fiscales
     */
    consultarPorDocumento(tipoDocumento: TipoDocumento, nroDocumento: string): Observable<DatosFiscales> {
        const solicitud: SolicitudConsultaPadron = {
            tipoDocumento,
            nroDocumento
        };

        return this.consultar(solicitud);
    }

    /**
     * Método privado para realizar la consulta real
     */
    private consultar(solicitud: SolicitudConsultaPadron): Observable<DatosFiscales> {
        const body = {
            credenciales: this.obtenerCredenciales(),
            solicitud,
            demo: this.esAmbienteDemo()
        };

        return this.http.post<RespuestaConsultaPadron>(this.API_URL, body).pipe(
            map(response => {
                if (response.success && response.datosFiscales) {
                    return response.datosFiscales;
                } else {
                    throw new ArcaError(
                        response.error || 'Error al consultar Padrón A13',
                        'PADRON_CONSULTA_ERROR',
                        response.details || 'Respuesta sin datos fiscales'
                    );
                }
            }),
            catchError(this.handleError)
        );
    }

    /**
     * Obtiene credenciales desde el almacenamiento local o servicio de autenticación
     */
    private obtenerCredenciales(): any {
        // Obtener credenciales del usuario actual
        const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
        const cuenta = JSON.parse(localStorage.getItem('cuentaActiva') || '{}');

        return {
            certUrl: user.certUrl,
            keyUrl: user.keyUrl,
            cuit: cuenta.cuit || user.cuit,
            pathCuenta: cuenta.path || `cuentas/${user.uid}/`
        };
    }

    /**
     * Determina si estamos en ambiente de demostración
     */
    private esAmbienteDemo(): boolean {
        return window.location.hostname.includes('localhost') ||
            window.location.hostname.includes('homo') ||
            localStorage.getItem('ambienteDemo') === 'true';
    }

    /**
     * Valida formato de CUIT (11 dígitos)
     */
    private validarCUIT(cuit: string): boolean {
        return /^\d{11}$/.test(cuit);
    }

    /**
     * Valida formato de DNI (7 u 8 dígitos)
     */
    private validarDNI(dni: string): boolean {
        return /^\d{7,8}$/.test(dni);
    }

    /**
     * Manejador de errores genérico
     */
    private handleError(error: HttpErrorResponse | any): Observable<never> {
        let errorMessage = 'Error desconocido';

        if (error instanceof ArcaError) {
            errorMessage = error.message;
        } else if (error.error instanceof ErrorEvent) {
            // Error del lado del cliente
            errorMessage = `Error: ${error.error.message}`;
        } else if (error.error?.error) {
            // Error de la API
            errorMessage = error.error.error;
            if (error.error.details) {
                errorMessage += ` - ${error.error.details}`;
            }
        } else if (error.message) {
            errorMessage = error.message;
        }

        console.error('Error en PadronService:', errorMessage, error);
        return throwError(() => new Error(errorMessage));
    }

    /**
     * Formatea CUIT con guiones (ej: 20-12345678-9)
     */
    formatearCUIT(cuit: string): string {
        const cuitLimpio = cuit.replace(/[-.]/g, '');
        if (cuitLimpio.length === 11) {
            return `${cuitLimpio.substring(0, 2)}-${cuitLimpio.substring(2, 10)}-${cuitLimpio.substring(10)}`;
        }
        return cuit;
    }

    /**
     * Formatea DNI con puntos (ej: 25.123.456)
     */
    formatearDNI(dni: string): string {
        const dniLimpio = dni.replace(/[.]/g, '');
        if (dniLimpio.length === 8) {
            return `${dniLimpio.substring(0, 2)}.${dniLimpio.substring(2, 5)}.${dniLimpio.substring(5)}`;
        } else if (dniLimpio.length === 7) {
            return `${dniLimpio.substring(0, 1)}.${dniLimpio.substring(1, 4)}.${dniLimpio.substring(4)}`;
        }
        return dni;
    }

    /**
     * Obtiene la descripción del tipo de documento
     */
    getDescripcionTipoDocumento(tipo: TipoDocumento): string {
        const tipos: Record<TipoDocumento, string> = {
            [TIPOS_DOCUMENTO.CUIT]: 'CUIT',
            [TIPOS_DOCUMENTO.CUIL]: 'CUIL',
            [TIPOS_DOCUMENTO.CDI]: 'CDI',
            [TIPOS_DOCUMENTO.LE]: 'LE',
            [TIPOS_DOCUMENTO.LC]: 'LC',
            [TIPOS_DOCUMENTO.CI_EXTRANJERA]: 'CI Extranjera',
            [TIPOS_DOCUMENTO.DNI]: 'DNI'
        };
        return tipos[tipo] || 'Documento';
    }

    /**
     * Determina si el contribuyente es persona física
     */
    esPersonaFisica(datos: DatosFiscales): boolean {
        return datos.tipoPersona?.toUpperCase() === 'FISICA';
    }

    /**
     * Determina si el contribuyente está activo
     */
    estaActivo(datos: DatosFiscales): boolean {
        return datos.estadoClave?.toUpperCase() === 'ACTIVO';
    }

    /**
     * Obtiene el nombre completo (para personas físicas)
     */
    getNombreCompleto(datos: DatosFiscales): string {
        if (datos.razonSocial) return datos.razonSocial;
        if (datos.apellido && datos.nombre) {
            return `${datos.apellido}, ${datos.nombre}`;
        }
        return datos.nombre || datos.apellido || 'Sin nombre';
    }
}