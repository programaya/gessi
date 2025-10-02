import { inject, Injectable } from '@angular/core';
import { Auth, 
         user,
         GoogleAuthProvider, 
         signInWithPopup, 
         signOut} from '@angular/fire/auth';
import { Firestore, 
         getDoc, 
         doc, 
         setDoc} from '@angular/fire/firestore';
import { Router } from '@angular/router';

//Bases
import { Usuarios, 
         Cuentas } from '@dbTabla/cuenta.model' 
import { StorageService, Local } from '@serv/localStorage/localStorage.service'
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { SyncService } from '@dbSync/sync.service'

// DiPS
import { DipsUtils } from '@comun/utils'
import { DipsUsuarioService } from '@serv/usuario/usuario.service'


export interface AuthResult {
  success: boolean;
  user?: any;
  error?: string;
  errorCode?: string;
}

@Injectable({ providedIn: 'root' })
export class SesionService {

  corrienteUser$ = user(this._auth); // Observable del usuario actual de Firebase
  #dbService   = inject(NgxIndexedDBService);
  #syncService = inject(SyncService);

  constructor(
    private _auth: Auth,
    private _usuarioService: DipsUsuarioService,
    private _db: Firestore,
    private _local: StorageService,
    private router: Router
  ) {  }

  async loginConGoogle(): Promise<AuthResult> {

    try {

      const result = await signInWithPopup(this._auth, new GoogleAuthProvider());

      console.log('¡Inicio de sesión exitoso!', result.user)

      if (result.user) {
        //Salva uid
        this._usuarioService.setUsuarioUID(result.user.uid)

        await this._actualizaUsuario(result.user)
      }
      
      return {
        success: true,
        user: result.user
      };

    } catch (error: any) {
      console.error('Error en autenticación:', error);
 
      return {
        success: false,
        error: 'Error desconocido en el inicio de sesión',
        errorCode: 'unknown-error'
      };
      
    }
  }  

  private async _actualizaUsuario(usuario: any) {

    let datos: Usuarios

    // Analiza si es o no nuevo, es decir si ya existe
    const usuarioRef = doc(this._db, this._usuarioService.coleccionUsuarios, usuario.uid)
    const verificaUsuario = await getDoc(usuarioRef)

    if (!verificaUsuario.exists()) {    // Si es un usuario nuevo
      console.log('Usuario nuevo - creando registro');

      const token = DipsUtils.generateGUID()
      datos = {
        uid: usuario.uid,
        token: token,  // id de Equipo
        nombre: usuario.displayName || '',
        email: usuario.email,
        busqueda: DipsUtils.buscaNombreMail(usuario.displayName, usuario.email),
        foto: usuario.photoURL ? usuario.photoURL.trim() : '',
        tipoAdmin: true,
        rol: 'Administrador',

        // Cuenta asociada
        idCuenta: usuario.uid,
        emailCuenta: usuario.email,
        estado: 'Activo',

        // Generales    
        fechaCreacion: new Date(),
        fechaUltimoIngreso: new Date(),
        // fechaVencimiento: this.sumarDias(new Date(usuario.metadata.creationTime), 30),
        sesion:  DipsUtils.generateGUID(),
        sucursal: 'central',
        onLine: true,
      }

      // Actualiza Equipo
      this._actualizaEquipo(datos)

    } else {

      const usuarioExistente = verificaUsuario.data() as Usuarios;

      datos = {   //verificaUsuario.data() as Usuarios;
        ...usuarioExistente,
        foto: usuario.photoURL.trim(),  
        fechaUltimoIngreso: new Date(),
        sesion:  DipsUtils.generateGUID(),
        onLine: true
      }

      // Actualizar equipo solo si cambio la foto
      if (usuarioExistente.foto !== usuario.photoURL.trim()) {
        this._actualizaEquipo(datos)
      }
      
    }

    // Crea o actualiza el usuario 
    try {
      await setDoc(usuarioRef, datos);
    } catch (e) {
      console.error('Error al guardar usuario en Firestore', e);
      throw new Error('No se pudo guardar la sesión');
    }
    
    // Si es nuevo o es admin, crea o actualiza la cuenta
    if (verificaUsuario.data()?.['tipoAdmin'] === true || !verificaUsuario.exists()) {
      await this._actualizaCuenta(usuario)
    }

    // nuevo local y en service Usuario
    this._usuarioService.setUsuario(datos) // salva usuario nuevo
    this._actualizaLocal(datos)

  }

  private async _actualizaCuenta(cuenta: any) {
    
    let datos: Cuentas

    // Verifica si ya existe la cuenta
    const verificaCuenta = await getDoc(doc(this._db, this._usuarioService.coleccionCuentas, cuenta.uid))
      
    if (!verificaCuenta.exists()) {    // Si es un usuario nuevo

      // Lee el plan inicial
      const leeplan = await getDoc(doc(this._db, 'Planes', 'inicial'))

      // Verificar si el plan No existe
      if (!leeplan.exists()) {
        console.error('Documento de plan no encontrado');
        return;
      }

          //Calculo de fechas
      const fechaActual = new Date();
      const fechaVencimiento = new Date(fechaActual);

      const planData = leeplan.data();  // Datos del plan para que no de nulo
    
      // Verificación segura de datos
      const diasDuracion = planData?.['diasDuracion'] ?? 0;
      const diasPeriodoGracia = planData?.['diasPeriodoGracia'] ?? 0;
      const nombrePlan = planData?.['nombre'] ?? 'Inicial';
      const permisos = planData?.['permisos'] ?? {};

      fechaVencimiento.setDate(fechaActual.getDate() + diasDuracion);

      const fechaFinGracia = new Date(fechaVencimiento);
      fechaFinGracia.setDate(fechaVencimiento.getDate() + diasPeriodoGracia);
  
      datos = {      
        uid: cuenta.uid,
        email: cuenta.email,
        nombre: 'Empresa ' + cuenta.displayName,
        busqueda: DipsUtils.buscaNombreMail(cuenta.displayName, cuenta.email),
        eslogan: '',        
        foto: '',
        comparteCuenta: false,

        direccion: {
          calle: '',
          ciudad: '',
          provincia: '',
          pais: '',
          codPostal: '',
          telefono: '',
          web: '',
        },

        sucursales: [{nombre: 'central', puntoVenta: 1}],

        fiscal: {
          iva: 0,
          cuit: 0,
          ingBruto: '',
          establecimiento: '',
          sede: '',
          inicioActividad: cuenta.metadata.creationTime,
          percepcion: '',
          retencion: '',    
          vencimientoFE: ''       
        },

        plan: { 
          id: leeplan.id,
          nombre: nombrePlan,       
          permisos: permisos,

          fechaInicio: fechaActual,
          fechaVencimiento: fechaVencimiento,
          fechaFinGracia: fechaFinGracia,
          importePagado: 0,
          estado: 'activo'
        },

        fechaCreacion: cuenta.metadata.creationTime,
        fechaUltimoIngreso: cuenta.metadata.creationTime,
      }

    } else {

      // Usuario existente - actualizar último login
      datos = verificaCuenta.data() as Cuentas;

      datos.fechaUltimoIngreso = new Date();

    }
   
    // Crea o actualiza la cuenta
    await setDoc(doc(this._db, this._usuarioService.coleccionCuentas, cuenta.uid), datos, { merge: true })

    this._usuarioService.setCuenta(datos) // salva cuenta nueva o actualizada

  }

  private _actualizaLocal(datos: any){

    //* 1 se verifica que si ha usado antes en este dipositivo    
    const item = this._local.getItem<Local>('gessi')

    if (item == null) {  // dispositivo nuevo

      const local = {
        device: DipsUtils.generateGUID(),
        sucursal: datos.sucursal,
        sesion: datos.sesion,
      }          

      this._local.setItem('gessi', local) // salva nuevo

    } else { // ya existe dispositivo

      console.log("dispositivo existe")

      //* 2 actualiza sesion
      this._local.updateField('gessi', 'sesion', datos.sesion)

      //* 3 actualiza sucursal
      this._local.updateField('gessi', 'sucursal', datos.sucursal)

    }

  }  

  private async _actualizaEquipo(datos: any) {

    const equipoRef = doc(this._db, this._usuarioService.coleccionCuentas, datos.uid, 'equipo', datos.token)
 
    const verificaEquipo = await getDoc(equipoRef)

    if (!verificaEquipo.exists()) {    // Si es un usuario nuevo en el equipo
      console.log('Usuario nuevo en el equipo - creando registro');

      const datosEquipo = {
        id: datos.token,
        nombre: datos.nombre,
        email: datos.email,
        foto: datos.foto,
        rol: datos.rol,
  
        direccion: {
          calle: '',
          ciudad: '',
          provincia: '',
          pais: '',
          codPostal: '',
          telefono: '',
        },  
  
        estado: datos.estado,
  
        // Generales
        idUsuario: datos.uid,
        sucursal: datos.sucursal,
        onLine: true,

      };
      
      const token = DipsUtils.generateGUID()
      datos = {
        uid: usuario.uid,
        token: token,  // id de Equipo
        nombre: usuario.displayName || '',
        email: usuario.email,
        busqueda: DipsUtils.buscaNombreMail(usuario.displayName, usuario.email),
        foto: usuario.photoURL ? usuario.photoURL.trim() : '',
        tipoAdmin: true,
        rol: 'Administrador',

        // Cuenta asociada
        idCuenta: usuario.uid,
        emailCuenta: usuario.email,
        estado: 'Activo',

        // Generales    
        fechaCreacion: new Date(),
        fechaUltimoIngreso: new Date(),
        // fechaVencimiento: this.sumarDias(new Date(usuario.metadata.creationTime), 30),
        sesion:  DipsUtils.generateGUID(),
        sucursal: 'central',
        onLine: true,
      }

      // Actualiza Equipo
      this._actualizaEquipo(datos)

    } else {

      const usuarioExistente = verificaUsuario.data() as Usuarios;

      datos = {   //verificaUsuario.data() as Usuarios;
        ...usuarioExistente,
        foto: usuario.photoURL.trim(),  
        fechaUltimoIngreso: new Date(),
        sesion:  DipsUtils.generateGUID(),
        onLine: true
      }

      // Actualizar equipo solo si cambio la foto
      if (usuarioExistente.foto !== usuario.photoURL.trim()) {
        this._actualizaEquipo(datos)
      }
      
    }

    // Crea o actualiza el usuario 
    try {
      await setDoc(usuarioRef, datos);
    } catch (e) {
      console.error('Error al guardar usuario en Firestore', e);
      throw new Error('No se pudo guardar la sesión');
    }


  }



  private async _ingresaEquipo(datos: any, token: string) {

    const datosEquipo = {
      id: datos.token,
      nombre: datos.nombre,
      email: datos.email,
      foto: datos.foto,
      rol: datos.rol,

      direccion: {
        calle: '',
        ciudad: '',
        provincia: '',
        pais: '',
        codPostal: '',
        telefono: '',
      },  

      estado: datos.estado,

      // Generales
      idUsuario: datos.uid,
      sucursal: datos.sucursal,
      onLine: true,

      //Sincronizacion
      createdAt: '',
      updatedAt: '',
      _localVersion: 0,
      _deviceId: '',
      _branchId: '',
      _pendingSync: false
    };
    


  }

  private async _updateEquipo(datos: any) {

    datos = this.#syncService.preparaParaSync(datos);

    this.#dbService.update('equipo', datos).subscribe({
        next: (key) => {
            this.#syncService.notificarCambio()  //Notificacion de cambio para iniciar syncronizacion
        },
        error: (event: Event) => {
            const request = event.target as IDBRequest;
            if (request.error?.name === 'ConstraintError') {
                console.error('Clave duplicada');
            } else {
                console.error('Otro error de IndexedDB:', request.error);
            }
        }
    });
  }


  /**
   * userFinSesion
   */
  async userFinSesion(){

    await signOut(this._auth); // Cierra Sesion firebase

    // cierra sesion local
    this._local.updateField('gessi', 'sesion', '')  // borra sesion

  }


}  
