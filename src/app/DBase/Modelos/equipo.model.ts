// Equipo

import { SyncItem, EsquemaSyncVersion, EsquemaSyncPendiente, EsquemaSyncConflicto, EsquemaSyncBranch } from '@dbSync/sync.interface'

// Modelo
export interface Equipo extends SyncItem {
  id: string;   // id de Equipo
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
  idUsuario?: string;
  sucursal?: string;
  onLine?: boolean;               // ESTA PENDINTE DE HACER
}

//Esquema
export let equipoEsquema = {

  store: 'Equipo', // tabla

  storeConfig: {
    keyPath: 'id',          
    autoIncrement: false    
  },

  storeSchema: [
    {
      name: 'rolIndex',         
      keypath: 'rol',           
      options: { unique: false } 
    },
    {
      name: 'estadoIndex',         
      keypath: 'estado',           
      options: { unique: false } 
    },
    {
      name: 'nombreIndex',      
      keypath: 'nombre',        
      options: { unique: false } 
    },

    // Sincronizacion
    EsquemaSyncVersion, 
    EsquemaSyncPendiente, 
    EsquemaSyncConflicto, 
    EsquemaSyncBranch    

  ]
}

// en el componente usarlo como
// Equipo: Equipo = new EquipoIni();

// --------------------------------------------------------------------------------------
// Equipo
// --------------------------------------------------------------------------------------
export class EquipoIni implements Equipo {
  id!: ''   // id de Equipo
  nombre!: ''
  email!: ''
  foto!: ''
  rol!: ''            // Titulo del Cargo en la empresa

  direccion?: {
      calle: ''
      ciudad: ''
      provincia: ''
      pais: ''
      codPostal: ''
      telefono: ''
  }

  estado!: ''

  // Generales
  idUsuario!: ''
  sucursal!: ''
  onLine!: true               // ESTA PENDINTE DE HACER

  //Sincronizacion
  createdAt!: '';
  updatedAt!: '';
  _localVersion!: 0;
  _deviceId!: '';
  _branchId!: '';
  _pendingSync!: false
 

}
