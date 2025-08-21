export class factItems {

    codSKU: string;
    barra: string;
    descripcion: string;
    cantidad: number;
    unitario: number;
    importe: number;
    iva: number;
    descuento: number;
    unidad: string;
    neto: number;
    unid: string;

    // solo de vista
    hovered?: boolean;
  
    constructor(dato?: any){
    
        dato = dato || {};
        this.codSKU = dato.codSKU || '';
        this.descripcion = dato.nombre || '';
        this.barra = dato.codBarra || '';
        this.unitario = dato.precio || '';
        this.cantidad = dato.cantidad || 0;
        this.importe = dato.importe || 0;
        this.iva = dato.iva || 0;
        this.descuento = dato.descuento || 0;
        this.unidad = dato.unidad || '';
        this.neto = dato.neto || 0;
        this.unid = dato.unid || '';
    }
}
  
export class Cliente {

    codigo: string;

    // Basico
    esEmpresa: boolean;
    nombres: string;
    apellido: string;
    empresa: string;
    nombre: string;
    iva: string;
    cuit: string;
    email:string;


    // Datos Domicilio
    domicilio: string;
    ciudad: string;
    provincia: string;
    codPostal: string;
    tel: string;

    noIngBruto: string;

    constructor(dato?: any){
    
        dato = dato || {};
        this.codigo = dato.codigo || '';

        //Basico
        this.esEmpresa = dato.esEmpresa || '';
        this.nombres = dato.nombres || '';
        this.apellido = dato.apellido || '';
        this.empresa = dato.empresa || '';
        this.nombre = dato.nombre || '';
        this.iva = dato.iva || '';
        this.cuit = dato.cuit || '';
        this.email = dato.email || '';

        // Datos Domicilio
        this.domicilio = dato.domicilio || '';
        this.ciudad = dato.ciudad || '';
        this.provincia = dato.provincia || '';
        this.codPostal = dato.codPostal || '';
        this.tel = dato.tel || '';

        this.noIngBruto = dato.noIngBruto || '';

    }
  
}

export class Totales {

    total: number;
    netoIVA: [];
    netoIBr: [];
    iva: [];
    impInt: number;
    percNac: number;
    percIVA: number;
    percIBr: number;
    percMuni: number;
    descuento: number;
    textDescuento: string;
 
    constructor(dato?: any){
    
        dato = dato || {};
        this.total = dato.total || 0;
        this.netoIVA = dato.netoIVA || [];
        this.netoIBr = dato.netoIBr || [];
        this.iva = dato.iva || [];
        this.impInt = dato.impInt || 0;
        this.percNac = dato.percNac || 0;
        this.percIVA = dato.percIVA || 0;
        this.percIBr = dato.percIBr || 0;
        this.percMuni = dato.percMuni || 0;
        this.descuento = dato.descuento || 0;
        this.textDescuento = dato.email || '';
     
    }
  
}