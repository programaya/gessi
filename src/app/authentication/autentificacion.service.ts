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
import { DipsUsuarioService } from '@serv/usuario/usuario.service'

import { doc, Firestore, getDoc, setDoc } from '@angular/fire/firestore';

import { StorageService, Local } from '@serv/localStorage/localStorage.service'

// RXJS
import { BehaviorSubject } from 'rxjs';


import { DipsUtils } from '@comun/utils' 
import { isPlatformBrowser } from '@angular/common';
import { da, es } from '@faker-js/faker';
import { ErrorStateMatcher } from '@angular/material/core';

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
     //datos.telefono      = usuario.phoneNumber
      datos.foto          = usuario.photoURL
      datos.fechaCreacion = usuario.metadata.creationTime
      datos.sucursal      = 'central'

      datos.tipoAdmin   = true;
      datos.idCuenta    = datos.uid;
      datos.emailCuenta = datos.email;
      datos.estado      = 'Activo';
      datos.rol         = 'Administrador';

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

    const leeplan = await getDoc(doc(this._db, 'Planes', 'inicial'))

    // Verificar si el plan existe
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
 
    // Prepara datos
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
        nombre: nombrePlan,
        permisos: permisos,

        fechaInicio: fechaActual,
        fechaVencimiento: fechaVencimiento,
        fechaFinGracia: fechaFinGracia,
        importePagado: 0,
        estado: 'activo'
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
