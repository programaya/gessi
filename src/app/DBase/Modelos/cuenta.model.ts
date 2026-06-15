import { fa } from '@faker-js/faker';
import { Suscripcion } from '@plan/planes.service';

// --------------------------------------------------------------------------------------
// Usuarios
// --------------------------------------------------------------------------------------
export class Usuarios {
    nombre?: string;
    email?: string;
    busqueda?: string[];
    foto?: string;
    tipoAdmin?: boolean;
    rol?: string;            // Titulo del Cargo en la empresa

    // Cuenta asociada
    idCuenta?: string;
    emailCuenta?: string;
    estado?: string;

    // Generales
    uid?: string;
    token?: string;   // id de Equipo
    fechaCreacion?: Date;
    fechaUltimoIngreso?: Date;
    fechaVencimiento?: Date;
    sesion?: string;
    sucursal?: string;
    onLine?: boolean;               // ESTA PENDINTE DE HACER
    datos: number


    constructor(dato?: any) {

        dato = dato || {};

        // Usuario
        this.nombre = dato.nombre || '';
        this.email = dato.email || '';
        this.busqueda = dato.busqueda || [];
        this.foto = dato.foto || '';
        this.tipoAdmin = dato.tipoAdmin || false;
        this.rol = dato.rol || ''

        // Cuenta
        this.idCuenta = dato.idCuenta || '';
        this.emailCuenta = dato.emailCuenta || '';
        this.estado = dato.estado || '';

        // Generales
        this.uid = dato.uid || '';
        this.fechaCreacion = dato.fechaCreacion || Date;
        this.fechaUltimoIngreso = dato.fechaUltimoIngreso || Date;
        this.fechaVencimiento = dato.fechaVencimiento || Date;
        this.sesion = dato.sesion || '';
        this.sucursal = dato.sucursal || 'central';
        this.onLine = dato.onLine || true;
        this.datos = dato.datos || 0;

    }

}

export const datosUsuarios = {
    haVistoTutoriao: 1 << 0,   // 1

}


/**  CLAVES USUARIOS
 *
 *   con busqueda activado
 *
 *      - Busqueda array    Nombre Asc
 *      - Busqueda array    Nombre Desc
 *      - Busqueda array    email Asc
 *      - Busqueda array    email Desc
 *
 *  con Filtro
 *
 *      - idCuenta Asc  Nombre Asc
 *      - idCuenta Asc  Nombre Desc
 *      - idCuenta Asc  email Asc
 *      - idCuenta Asc  email Desc
 *
*/


// --------------------------------------------------------------------------------------
// Cuentas
// --------------------------------------------------------------------------------------
// sucursal.model.ts
export interface Sucursal {
    nombre: string;
    puntoVenta: number;
}


export class Cuentas {

    email?: string;
    nombre?: string;        //razon social
    fantasia?: string;       //nombre fantasia
    busqueda?: string[];
    eslogan?: string;
    foto?: string;
    comparteCuenta?: boolean;

    direccion?: {
        calle: string;
        ciudad: string;
        provincia: string;
        pais: string;
        codPostal: string;
        telefono: string;
        web: string;
    }

    sucursales: Sucursal[]

    fiscal?: {
        iva?: number
        cuit?: number
        ingBruto?: string
        establecimiento?: string
        sede?: string
        inicioActividad?: Date
        percepcion?: string
        retencion?: string
        vencimientoFE?: string
    }

    plan: Suscripcion

    // Generales
    uid?: string;
    fechaCreacion?: Date;
    fechaUltimoIngreso?: Date;
    datos: number

    constructor(dato?: any) {

        dato = dato || {};

        this.email = dato.email || '';
        this.nombre = dato.nombre || '';
        this.busqueda = dato.busqueda || [];
        this.eslogan = dato.eslogan || '';
        this.foto = dato.foto || '';
        this.comparteCuenta = dato.comparteCuenta || false;

        // Generales
        this.uid = dato.uid || '';
        this.fechaCreacion = dato.fechaCreacion || Date;
        this.fechaUltimoIngreso = dato.fechaUltimoIngreso || Date;

        this.sucursales = dato.sucursales || [{ nombre: 'central', puntoVenta: 1 }];
        this.fiscal = dato.fiscal || {};
        this.plan = dato.plan || {};
        this.direccion = dato.direccion || {};
        this.datos = dato.datos || 0;

    }
}

export const datosCuenta: any = {
    // Flags              posicion    binario
    impresoraTicket: 1 << 0,       // 1
    facturaM: 1 << 1,       // 2

    // CtaCte: 1 << 2, // 4
    // Iva: 1 << 3,     // 8
    // Sincro:     1 << 4,     // 16
    // Configuracion: 1 << 5, // 32

    // // Acciones
    // Crear: 1 << 6,       // 64
    // Editar: 1 << 7,      // 128
    // Eliminar: 1 << 8,    // 256
    // Ver: 1 << 9,         // 512


}

// Opcional: Tipo para los keys del objeto
export type datosCuentaKey = keyof typeof datosCuenta;
// Opcional: Tipo para los valores del objeto
export type datosCuentaValue = typeof datosCuenta[datosCuentaKey];


// --------------------------------------------------------------------------------------
// OPCIONES
// --------------------------------------------------------------------------------------

// export interface Estados {
//     activo?: boolean;
//     pendiente?: boolean;
//     rechazado?: boolean;

// --------------------------------------------------------------------------------------
// Equipo
// --------------------------------------------------------------------------------------


export class Equipo {
    id: string;   // id de Equipo
    nombre: string;
    email: string;
    foto: string;
    rol: string;            // Titulo del Cargo en la empresa
    tipoAdmin?: boolean;


    direccion?: {
        calle: string;
        ciudad: string;
        provincia: string;
        pais: string;
        codPostal: string;
        telefono: string;
    }

    estado?: string;

    // Generales
    idUsuario?: string;
    sucursal?: string;
    onLine?: boolean;               // ESTA PENDINTE DE HACER

    constructor(dato?: any) {

        dato = dato || {};

        this.id = dato.id || '';
        this.nombre = dato.nombre || '';
        this.email = dato.email || '';
        this.foto = dato.foto || '';
        this.rol = dato.rol || ''
        this.tipoAdmin = dato.tipoAdmin || false;

        this.direccion = dato.direccion || {};

        this.estado = dato.estado || '';
        this.idUsuario = dato.idUsuario || '';
        this.sucursal = dato.sucursal || ''
        this.onLine = dato.onLine || true;

    }
}