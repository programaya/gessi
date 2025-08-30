import { Injectable } from '@angular/core';

// firebase
import { Auth, 
        browserSessionPersistence, 
        createUserWithEmailAndPassword, 
        sendEmailVerification, 
        sendPasswordResetEmail, 
        setPersistence, 
        signInWithEmailAndPassword, 
        signOut, 
        updateProfile, 
        User } from '@angular/fire/auth';
import { onAuthStateChanged } from 'firebase/auth';

//Bases
import { Usuarios, 
         Cuentas } from '@dbTabla/cuenta.model'

import { doc, Firestore, getDoc, setDoc } from '@angular/fire/firestore';

import { StorageService, Local } from '@serv/localStorage/localStorage.service'

// RXJS
import { BehaviorSubject } from 'rxjs';


import { DipsUtils } from '@comun/utils' 
import { DipsUsuarioService } from '@serv/usuario/usuario.service'
import { isPlatformBrowser } from '@angular/common';
import { da } from '@faker-js/faker';

@Injectable({
  providedIn: 'root'
})
export class AutentificacionService {

  private _errorAuth: String = "";     // Retorna el error

  // Usuario en firebase
  private _usuarioActual = new BehaviorSubject<User | null>(null);
  public usuarioActual$ = this._usuarioActual.asObservable();

  private _datosUsuario!: Usuarios

  constructor(
      private _auth: Auth,
      private _usuarioService: DipsUsuarioService,
      private _db: Firestore,
      private _local: StorageService
  ) {

    // Escuchar cambios en el estado de autenticación
    onAuthStateChanged(this._auth, (user) => {
      this._usuarioActual.next(user)
    });

  }


  // -----------------------------------------------------------------------------------------------------
  // @ Autentificacion con email 
  // -----------------------------------------------------------------------------------------------------

//   /**
//    * registroConMail
//    * 
//    */
  async registroConMail(email: any, pass: any, nombre: any) {

    // limpia posibles errores
    this._errorAuth = ''

    try {
      
      const userCredential = await createUserWithEmailAndPassword(this._auth, email, pass); // crea usuario
      const user = userCredential.user;

      if (user) {

        await updateProfile(user, {   // Se actualiza el nombre
            displayName: nombre
        });

        //Salva uid
        this._usuarioService.setUsuarioUID(user.uid)

        // envia mail de verificacion
        await sendEmailVerification(user)

        await this._actualizaUsuario(user, true); // actualiza el usuario

        return null;
      }

      return null;
     
      // //const usuario = this._usuarioActual.value
      // this._usuarioService.usuario$.subscribe(async (usuario: any) => {

      //     // procesos cuando no hay error
      //     await updateProfile(usuario!, {   // Se actualiza el nombre
      //           displayName: nombre
      //     });

      //     this._usuarioService.setUsuario(usuario) // fuerza la actualizacion

      //     // envia mail de verificacion
      //     await sendEmailVerification(usuario!)

      //     await this._actualizaUsuario(usuario, true); // actualiza el usuario

      //     return usuario
      // })

    } catch (e: any) { // procesos cuando hay error

      switch (e.code) {
             
        case "auth/email-already-in-use":
          this._errorAuth = 'Este correo ya está en uso.';
          break;

        case 'auth/invalid-email':
          this._errorAuth = 'El correo electrónico no es válido.';
          break;

        case 'auth/operation-not-allowed':
          this._errorAuth = 'Operación no permitida.';
          break;

        case 'auth/weak-password':
          this._errorAuth = 'La contraseña es demasiado débil.';
          break;

        default:
          this._errorAuth = e.message || 'Error desconocido.';
 
      }
      
    } 

    return this._errorAuth
  }


//   /**
//    * inicioConMail
//    * 
//    */
  async inicioConMail(email: any, pass: any, recuerdo: any) {

    this._errorAuth = '';

    try {

      console.log("inicioConMail")

      await setPersistence(this._auth, browserSessionPersistence)

      const userCredential = await signInWithEmailAndPassword(this._auth, email, pass);
      const user = userCredential.user;

      console.log("user credencial", user)

      // salva uid
      this._usuarioService.setUsuarioUID(user.uid)



      if (user.emailVerified) {

        this._errorAuth = '';
        //this.usuarioActual = usuario.user

        //this.userAutentificado()

        console.log("email verificado")

        await this._actualizaUsuario(user, recuerdo); // actualiza el usuario

        console.log("retorno de actualiza usuario")
        
      } else {

        this._errorAuth = 'Confirma tu correo antes de iniciar sesión.'
      }

    } catch (e: any) {

      console.log("ERROR DE INICIO CON MAIL", e)

      switch (e.code) {
        case 'auth/invalid-email':
          this._errorAuth = 'Correo inválido.';
          break;

        case 'auth/user-disabled':
          this._errorAuth = 'Usuario deshabilitado.';
          break;

        case 'auth/user-not-found':
          this._errorAuth = 'Usuario no encontrado.';
          break;

        case 'auth/wrong-password':
          this._errorAuth = 'Contraseña incorrecta.';
          break;

        case 'auth/too-many-requests':
          this._errorAuth = 'Demasiados intentos. Inténtalo más tarde.';
          break;

        case 'auth/network-request-failed':
          this._errorAuth = 'Problema de conexión. Revisa tu red.';
          break;

        case 'auth/internal-error':
          this._errorAuth = 'Error interno. Inténtalo más tarde.';
          break;

        case 'auth/operation-not-allowed':
          this._errorAuth = 'Inicio de sesión deshabilitado.';
          break;

        default:
          this._errorAuth = 'Ocurrió un error desconocido.';

      }
    } 

    return this._errorAuth
  }

  /**
   *  resetPassword
   * 
   * Recuperar contraseña
   * Envia un mail para reset la clave
   * 
   */
  async resetPassword(email: any) {

    this._errorAuth = '';

    try {
      await sendPasswordResetEmail(this._auth, email);

    } catch (e: any) {
      console.log("error reset", e)

      switch (e.code) {
        case 'auth/invalid-email':
          this._errorAuth = 'Correo inválido.';
          break;

        case 'auth/user-disabled':
          this._errorAuth = 'Usuario deshabilitado.';
          break;

        case 'auth/user-not-found':
          this._errorAuth = 'Usuario no encontrado.';
          break;

        case 'auth/network-request-failed':
          this._errorAuth = 'Problema de conexión. Revisa tu red.';
          break;

        case 'auth/internal-error':
          this._errorAuth = 'Error interno. Inténtalo más tarde.';
          break;

        default:
          this._errorAuth = 'Ocurrió un error desconocido.';

      }
    } 
    
    return this._errorAuth
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Manejo e informacion de CUENTAS y USUARIOS
  // -----------------------------------------------------------------------------------------------------

  /**
   * actualizaUsuario
   * 
   * Graba los datos del usuario en la cuenta durante el login
   * 
   */
  private async _actualizaUsuario(usuario: any, recuerdo = false) {

    console.log("actualizaUsuario")

    // Analiza si es o no nuevo, es decir si ya existe
    const verificaUsuario = await getDoc(doc(this._db, this._usuarioService.coleccionUsuarios, usuario.uid))

    const datos: Usuarios = {
      fechaUltimoIngreso: usuario.metadata.lastSignInTime,
      sesion:             DipsUtils.generateGUID(),
      onLine:             true,
    }

    if (!verificaUsuario.exists()) {    // Si es un usuario nuevo
      datos.uid           = usuario.uid
      datos.nombre        = usuario.displayName
      datos.email         = usuario!.email
      datos.busqueda      = this._generaClaves(usuario.displayName, usuario.email)
      datos.telefono      = usuario.phoneNumber
      datos.foto          = usuario.photoURL
      datos.fechaCreacion = usuario.metadata.creationTime
      datos.sucursal      = 'central'

      datos.tipoAdmin   = true;
      datos.idCuenta    = datos.uid;
      datos.emailCuenta = datos.email;
      datos.estado = 'Activo';
    //  datos.fechaVencimiento = this.sumarDias(new Date(user.metadata.creationTime), 30)
    }

    await setDoc(doc(this._db, this._usuarioService.coleccionUsuarios, usuario.uid), datos, { merge: true })

    if (!verificaUsuario.exists()) {
        await this._actualizaCuenta(datos)
    }

    // Lectura de datos
    const leeUsuario = await getDoc(doc(this._db, this._usuarioService.coleccionUsuarios, usuario.uid))
    if (leeUsuario.exists()) {      // si los datos existen procede a informarlos

      this._datosUsuario =  leeUsuario.data()

      // datos de la cuenta
      const leeCuenta = await getDoc(doc(this._db, this._usuarioService.coleccionCuentas, this._datosUsuario.idCuenta!))
      if (leeCuenta.exists()) {
          this._usuarioService.setCuenta(leeCuenta.data())
      }

    }
  
    // actualizacion local
    const nuevoLocal = {
      sesion:   datos.sesion,
      usuario:  usuario.displayName,
      email:    usuario.email,
      foto:     usuario.photoURL,
      sucursal: this._datosUsuario.sucursal
    }        

    this.actualizaLocal(nuevoLocal, recuerdo)

    return true;

  }


  /**
   * actualizaCuenta
   * 
   */
  private async _actualizaCuenta(cuenta: any) {

    console.log("actualizaCuenta")

    const cuentaRef = await doc(this._db, this._usuarioService.coleccionCuentas, cuenta.uid)

    const leeplan = await getDoc(doc(this._db, 'Planes', '1'))

    const datos: Cuentas = {
      uid:      cuenta.uid,
      email:    cuenta.email,
      nombre:   cuenta.nombre,
      busqueda: this._generaClaves(cuenta.nombre, cuenta.email),
      foto:     cuenta.foto,

      comparteCuenta: false,
      eslogan: '',
      fechaCreacion: cuenta.fechaCreacion,
      sucursales: [{nombre: 'central', puntoVenta: 1}],

      plan: { 
        id: leeplan.id,
        nombre: leeplan.data()!['nombre'],
        precio: leeplan.data()!['precio'],
        permisos: leeplan.data()!['permisos'],
        idGratis: leeplan.data()!['idGratis'],
        diasDuracion: leeplan.data()!['diasDuracion'],
        diasPeriodoGracia: leeplan.data()!['diasPeriodoGracia'],
        limiteUsuarios: leeplan.data()!['limiteUsuarios'],
        limiteAlmacenamiento: leeplan.data()!['limiteAlmacenamiento']
      }

    }

    console.log("datos", datos)

    await setDoc(cuentaRef, datos, { merge: true });

    console.log

  }

  /**
   * Actualiza los datos locales
   * @param datos 
   */
  actualizaLocal(datos: any, recuerdo = false){

    //* 1 se verifica que si ha usado antes en este dipositivo    
    const item = this._local.getItem<Local>('gessi')

    if (item == null) {  // dispositivo nuevo

      const local = {
        device: DipsUtils.generateGUID(),
        sucursal: datos.sucursal,
        sesion: datos.sesion,
        usuario: '',
        email: '',
        foto: ''
      }          

      this._local.setItem('gessi', local) // salva nuevo

    } else { // ya existe dispositivo

      console.log("dispositivo existe")

    //* 2 actualiza sesion
      this._local.updateField('gessi', 'sesion', datos.sesion)

      if (recuerdo) {       // debe recordar

        //* 3 actualiza nombre a recordar
          this._local.updateField('gessi', 'usuario', datos.usuario)        

        //* 4 actualiza email a recordar
          this._local.updateField('gessi', 'email', datos.email)

        //* 5 actualiza foto a recordar
        this._local.updateField('gessi', 'foto', datos.foto)

      } else {    // borra recuerdo

        this._local.updateField('gessi', 'usuario', '')        
        this._local.updateField('gessi', 'email', '')
      }

    }

  }

  /**
   * userFinSesion
   */
  async userFinSesion(){

    await signOut(this._auth); // Cierra Sesion firebase

    // cierra sesion local
    this._local.updateField('gessi', 'sesion', '')  // borra sesion
    this._local.updateField('gessi', 'usuario', '') // borra usuario
    this._local.updateField('gessi', 'email', '')   // borra email
    this._local.updateField('gessi', 'foto', '')    // borra foto

  }


  /**
   * =====================================================
   *  generaClaves
   * =====================================================
   * 
   * @param nombre 
   * @param email 
   * 
   * los parametros se ajustan segun las necesidades de cada base de datos
   * esta funcion permite crear claves de busqueda para multiples campos
   * 
   */
  private _generaClaves(nombre: string, email: string){ // se define los campos de busqueda

    // define posible datos faltantes agregar tantos como haga falta
    const campo1 = nombre.length > 0 ? `${nombre}` : '';
    const campo3 = email.length > 0 ? `${email}` : '';

    // se define las mezclas que se desee tener en cuenta
    const claveNombre = DipsUtils.creaClaves(campo1);
    const soloEmail = DipsUtils.creaClaves(campo3);

    // retorna array
    return [
      ...new Set([
        '',
        ...claveNombre,
        ...soloEmail
      ])
    ];
  }

}

// =================================
// =================================
// =================================
// =================================
// =================================
// =================================




//   //Chequea que el usuario esta loggeado o no
//   get estaLoggedIn(): boolean {
//     console.log("llama estaLoggedIn")
//     const token = localStorage.getItem('usuario')
//     const usuario = JSON.parse(token as string);

//     console.log("estaLoggedIn ", usuario)

//     if (usuario !== null && usuario.emailVerified !== false) {
//       this.actualUsuario = usuario
//       return true

//     } else {
//       this.actualUsuario = null
//       return false
//     }  

// //    return usuario !== null && usuario.emailVerified !== false ? true : false;

//   }



//   /**
//    *  resetPassword
//    * 
//    * Recuperar contraseña
//    * Envia un mail para reset la clave
//    * 
//    */
//   async resetPassword(email: any) {

//     this.errorAuth = '';

//     try {
//       await this._afsAuth.sendPasswordResetEmail(email);

//     } catch (e: any) {
//       this.errorAuth = e.code;
//     } 
//   }


//   // -----------------------------------------------------------------------------------------------------
//   // @ Datos Locales
//   // -----------------------------------------------------------------------------------------------------


//   async traeLocalDatos() {
  
//     return this._localService.getJsonValue('allarmeDatos')

//   }

//   async salvaLocalDatos() {

//     const local = await this.traeLocalDatos()

//     if (local == null){
//       let dato = {
//         idDispositivo: DipsUtils.generateGUID()
//       }
  
//       this._localService.setJsonValue('allarmeDatos', dato);

//     } 
  
//   }

//   async borraLocal() {
//     this._localService.clearValue('allarmeCuenta')
// //    localStorage.removeItem('allarmeCuenta');    
//   }

//   private async _traeLocalIdMensaje() {
  
//     return this._localService.getJsonValue('allarmeMensajes')

//   }

//   async localIdMensaje() {

//     let local = await this._traeLocalIdMensaje()

//     if (local == null){
//       let idDispositivo = DipsUtils.generateGUID()
      
//       this._localService.setJsonValue('allarmeMensajes', idDispositivo);

//       return idDispositivo // devuleve nuevo dato

//     } else {
//       return local  // devuelve almacenado
//     }
  
//   }

//   // -----------------------------------------------------------------------------------------------------
//   // @ Manejo e informacion de Usuario
//   // -----------------------------------------------------------------------------------------------------

//   /**
//    * actualUsuario
//    * devuelve los datos del usuario actual
//    */
//    async userActual() {

//     return await this._afsAuth.currentUser

//   } 

 
//   /**
//    * userFinSesion
//    */
//   async userFinSesion(){


//     console.log("PHP", "userFinSesion")

//     localStorage.setItem('usuario', 'null')
//     JSON.parse(localStorage.getItem('usuario')!)

//     await this._afsAuth.signOut();
//     this._phpService.token = undefined;
//     this._dipsUsuarioService.sesion = undefined;
//     this.router.navigate(['sesion/login']);
//   }

//   // -----------------------------------------------------------------------------------------------------
//   // @ Manejo e informacion de CUENTAS y USUARIOS
//   // -----------------------------------------------------------------------------------------------------

//   /**
//    * actualizaUsuario
//    * 
//    * Graba los datos del usuario en la cuenta durante el login
//    * 
//    */
//   async actualizaUsuario(user: any, nuevo: any) {

//     this._dipsUsuarioService.login = true;


//     console.log("======= actualiza Usuario", this.actualUsuario)

//     // Verificacion de no ser nuevo
//     if (!nuevo) {
     
//       // Analiza si es o no nuevo, es decir si ya existe
//       (await this.traeUsuario(user.uid))
//             .pipe(take(1))
//             .subscribe(async (resp: any) => {
//               const datoUsuario = new Usuarios(resp.payload.data())
//               this._dipsUsuarioService.setUsuario(datoUsuario)      // Usuario Actual

//               if (datoUsuario.uid == "") { // no existe por tanto es nuevo
//                 await this.agregaUsuario(user)

//               } else {
//                 await this.sesionUsuario(user.uid)
//               }

//             })

//     } else { // es nuevo

//       await this.agregaUsuario(user)
//     }

//     return true    

//   }

//   async agregaUsuario (user: any) {

//     console.log("agregaUsuario ***********************")
//     const datosUsuario: Usuarios = {
//       uid:                user.uid,
//       nombre:             user.displayName,
//       email:              user.email,
//       busqueda:           this.generaClaves(user.displayName, user.email),
//       telefono:           user.phoneNumber,
//       foto:               user.photoURL,
//       fechaCreacion:      user.metadata.creationTime,
//       fechaUltimoIngreso: user.metadata.lastSignInTime,
//       sesion:             DipsUtils.generateGUID(),
//       onLine:             true,
 
//       tipoAdmin: true,
//       idCuenta:    user.uid,
//       emailCuenta: user.email,
//       estado: 'Activo',
//       fechaVencimiento: this.sumarDias(new Date(user.metadata.creationTime), 30)
//     }

//     const usuarioRef = await this._dbUsuario.refUsuario(user.uid)

//     await usuarioRef.set(datosUsuario, { merge: true });
//     this._dipsUsuarioService.setUsuario(datosUsuario)

//     await this.actualizaCuenta(user.uid, datosUsuario)

//     this._dipsUsuarioService.sesion = datosUsuario.sesion;

//   }

//   async sesionUsuario(id: any) {

//     const datosSesion: Usuarios = {
//       sesion: DipsUtils.generateGUID(),
//       onLine: true
//     }

//     console.log("sesionUsuario=====", id)
//     await this._dbUsuario.actualizaDato(id, datosSesion)

//     await this.actualizaCuenta(id, datosSesion)    
  
//     this._dipsUsuarioService.sesion = datosSesion.sesion
//   }

//   /**
//    * actualizaCuenta
//    * 
//    */
//   async actualizaCuenta(id: any, cuenta: any) {

//     // Analiza si es o no nuevo, es decir si ya existe
//     this.traeCuenta(id)
//           .pipe(take(1))
//           .subscribe(async (resp) => {
//             const datoCuenta = new Cuentas(resp.payload.data())

//             if (datoCuenta.uid == "") { // no existe por tanto es nuevo
//               await this.agregaCuenta(cuenta)

//             } 

//           })

//   }

//   async agregaCuenta (user: any) {
//     const datosCuenta: Cuentas = {
//       uid:      user.uid,
//       email:    user.email,
//       nombre:   user.nombre,
//       busqueda: this.generaClaves(user.nombre, user.email),
//       foto:     user.foto,

//       comparteCuenta: true,  //tomado de Gessi en allarme siempre se comparte
//       eslogan: '',
//       fechaCreacion: user.fechaCreacion
//     }

//     const cuentaRef = await this._dbCuenta.refCuenta(user.uid)

//     await cuentaRef.set(datosCuenta, { merge: true });

//     console.log("PHP",  "agregaCuenta")
//     this._phpService.crud('+Cue', datosCuenta)
 
 
//   }

//   async actualizaPerfil(usuario: any){

//     const perfilRef = this._db.collection<Usuarios>(this.coleccionUsuarios).doc('/' + this.actualUsuario.uid)

//     const datos: Usuarios = {
//       nombre: usuario.nombre,
//       telegram: usuario.telegram,
//       busqueda: this.generaClaves(usuario.nombre, usuario.email),
//       foto: usuario.foto,
//       tipoAdmin: usuario.tipoAdmin === 'true' ? true : false,

//       // Cuenta asociada
//       idCuenta:  usuario.idCuenta,
//       emailCuenta: usuario.emailCuenta,
//       estado: usuario.estado,
//     }
    
//     perfilRef.set(datos, { merge: true });      // Salva Datos

//     if (usuario.tipoAdmin) {      // si es Administrador salva datos cuenta

//      // const cuentaRef = doc(this._dbFS, 'cuentas/', this.userDetalle.uid);
//       const cuentaRef = this._db.collection<Cuentas>(this.coleccionCuentas).doc('/' + this.actualUsuario.uid)

//       const datosCuenta: Cuentas = {
//         nombre: usuario.cuentaNombre,
//         busqueda: this.generaClaves(usuario.cuentaNombre, usuario.emailCuenta),
//         eslogan: usuario.cuentaEslogan,
//         foto: usuario.cuentaFoto,
//         comparteCuenta: usuario.cuentaComparte,
//       }

//       //await setDoc(cuentaRef, datos) // Salva Datos Cuenta
//       cuentaRef.set(datosCuenta, { merge: true });      // Salva Datos Cuenta

//     }

//   }

//   // actualiza los datos
//   async actualizaDato(id:any, info: any) {
//     return await this._db.collection<Usuarios>(this.coleccionUsuarios).doc(id).update(info);
//   }

//   /**
//    * 
//    * =====================================================
//    * Funciones de busqueda de Usuarios y Cuentas 
//    * =====================================================
//    */


//   traeCuenta(idCuenta: any) {

//     return this._dbCuenta.simple(idCuenta)
//   }

//   async traeUsuario(idUsuario: any) {

//     console.log("traeUsuario")
//     return await this._dbUsuario.simple(idUsuario)
    
//   }

//   buscaCuenta(mail: string){

//     return this._db.collection<Cuentas>(this.coleccionCuentas, (ref: any) => ref.where('email', '==', mail)).snapshotChanges()

//   }  

//   /* Función que suma o resta días a una fecha, si el parámetro
//    días es negativo restará los días*/
//   private sumarDias(fecha: Date, dias: any){
//     fecha.setDate(fecha.getDate() + dias);
//     return fecha;

//   }

