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

        direccion?: {
            calle: string;
            ciudad: string;
            provincia: string;
            pais: string;
            codPostal: string;
            telefono: string;
        }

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

    }
    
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

        this.sucursales = dato.sucursales || [{nombre: 'central', puntoVenta: 1}];
        this.fiscal = dato.fiscal || {};
        this.plan = dato.plan || {};
        this.direccion = dato.direccion || {};
       
    }    
}

// --------------------------------------------------------------------------------------
// OPCIONES
// --------------------------------------------------------------------------------------

// export interface Estados {
//     activo?: boolean;
//     pendiente?: boolean;
//     rechazado?: boolean;


// --------------------------------------------------------------------------------------
// Usuarios
// --------------------------------------------------------------------------------------
export class Equipo {
    token?: string;   // id de Equipo
    nombre?: string;
    email?: string;
    foto?: string;
    rol?: string;            // Titulo del Cargo en la empresa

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
    uid?: string;
    sesion?: string;
    sucursal?: string;
    onLine?: boolean;               // ESTA PENDINTE DE HACER

    constructor(dato?: any) {

        dato = dato || {};

        // Usuario
        this.nombre = dato.nombre || '';
        this.email = dato.email || '';
        this.foto = dato.foto || '';
        this.rol = dato.rol || ''

        this.estado = dato.estado || '';

        // Generales
        this.uid = dato.uid || '';
        this.sesion = dato.sesion || '';
        this.sucursal = dato.sucursal || 'central';
        this.onLine = dato.onLine || true;

    }

}
