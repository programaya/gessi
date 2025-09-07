import { Injectable } from '@angular/core';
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
    const verificaUsuario = await getDoc(doc(this._db, this._usuarioService.coleccionUsuarios, usuario.uid))
  
    if (!verificaUsuario.exists()) {    // Si es un usuario nuevo
      console.log('Usuario nuevo - creando registro');

      datos = {
        uid: usuario.uid,
        nombre: usuario.displayName,
        email: usuario.email,
        busqueda: this._generaClaves(usuario.displayName, usuario.email),
        telefono: usuario.phoneNumber,
        foto: usuario.photoURL.trim(),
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


    } else {
      
      datos = verificaUsuario.data() as Usuarios;
      
      datos.foto = usuario.photoURL.trim()  
      datos.fechaUltimoIngreso = new Date();
      datos.sesion =  DipsUtils.generateGUID();
      datos.onLine = true;
      
    }

    this._usuarioService.setUsuario(datos) // salva usuario nuevo

    // Crea o actualiza el usuario
    await setDoc(doc(this._db, this._usuarioService.coleccionUsuarios, usuario.uid), datos, { merge: true })

    console.log('Usuario actualizado en Firestore', verificaUsuario.data());

    if (verificaUsuario.data()?.['tipoAdmin'] === true || !verificaUsuario.exists()) {
      await this._actualizaCuenta(usuario)
    }

    // nuevo local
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
        busqueda: this._generaClaves(cuenta.displayName, cuenta.email),
        foto: '',

        comparteCuenta: false,
        eslogan: '',
        fechaCreacion: cuenta.metadata.creationTime,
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

    } else {

      // Usuario existente - actualizar último login
      datos = verificaCuenta.data() as Cuentas;

      datos.fechaUltimoIngreso = new Date();

    }

    this._usuarioService.setCuenta(datos) // salva cuenta nueva o actualizada
    
    // Crea o actualiza la cuenta
    await setDoc(doc(this._db, this._usuarioService.coleccionCuentas, cuenta.uid), datos, { merge: true })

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

  /**
   * userFinSesion
   */
  async userFinSesion(){

    await signOut(this._auth); // Cierra Sesion firebase

    // cierra sesion local
    this._local.updateField('gessi', 'sesion', '')  // borra sesion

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
