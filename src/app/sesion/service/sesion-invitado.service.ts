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
         Cuentas, 
         Equipo} from '@dbTabla/cuenta.model' 
import { StorageService, Local } from '@serv/localStorage/localStorage.service'
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { SyncService } from '@dbSync/sync.service'

// DiPS
import { DipsUtils } from '@comun/utils'
import { DipsUsuarioService } from '@serv/usuario/usuario.service'
import { DipsDialogoService } from '@serv/dialogo/dips-dialog.service';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';


export interface AuthResult {
  success: boolean;
  user?: any;
  error?: string;
  errorCode?: string;
}

@Injectable({ providedIn: 'root' })
export class SesionInvitadoService {

  #dialogoService = inject(DipsDialogoService);
  #alertasService = inject(DipsAlertaService);

  private _equipoRef: any;
  private _usuarioRef: any;
  private _datosEquipo: Equipo = {} as Equipo;

  constructor(
    private _auth: Auth,
    private _usuarioService: DipsUsuarioService,
    private _db: Firestore,
    private _local: StorageService,
    private router: Router
  ) {  }

  async loginConGoogle(idCuenta: string, token: string): Promise<AuthResult> {

    try {

      const result = await signInWithPopup(this._auth, new GoogleAuthProvider());

      if (result.user) {

        // 1 - Analizamos Equipo
        const verificaEquipo = await this._analizaEquipo(result.user, idCuenta, token);
        if (!verificaEquipo) {
          this.#alertasService.danger('Acceso denegado','', 3000, true);

          return {
            success: false,
            error: 'Acceso denegado',
            errorCode: 'access-error'
          };
        }

        // 2 - Analizamos Usuario
        const verificaUsuario = await this._analizaUsuario(result.user, idCuenta, token);
        if (!verificaUsuario) { 
          this.#alertasService.danger('Acceso denegado','', 3000, true);
          return {
            success: false,
            error: 'Acceso denegado',
            errorCode: 'access-error'
          };          
        } else {
          console.log('¡Inicio de sesión exitoso!')

          return {
            success: true,
            user: result.user
          };
        }

      }
      
      this.#alertasService.danger('Acceso denegado','', 3000, true);
      return {
        success: false,
        error: 'Acceso denegado',
        errorCode: 'access-error'
      };  

    } catch (error: any) {
      console.error('Error en autenticación:', error);
      this.#alertasService.danger('Error en autenticación','', 3000, true);

      return {
        success: false,
        error: 'Error desconocido en el inicio de sesión',
        errorCode: 'unknown-error'
      };
      
    }
  }  

  private async _analizaEquipo(datos: any, idCuenta: string, token: string): Promise<boolean> {

    // 1. Verificar si el equipo existe
    this._equipoRef = doc(this._db, this._usuarioService.coleccionCuentas, idCuenta, 'equipo', token)
    const verificaEquipo = await getDoc(this._equipoRef)

    // 2. Si NO existe → mostrar alerta y retornar false
    if (!verificaEquipo.exists()) {
      this.#dialogoService.danger(
        'Usted ya no tiene acceso al equipo',
        {
          linea2: 'Comuníquese con el Administrador',
          linea3: '¿O prefiere crear su propia empresa?',
          titulo: 'Atención',
        }
      );
      return false; // ❌ Acceso denegado

    } else {

      // 3 Analisis de estado
      this._datosEquipo = verificaEquipo.data() as Equipo;

      console.log("equipo existente", this._datosEquipo.estado)

      if (this._datosEquipo.estado !== 'invitado') {  // No es un Invitado

        if (this._datosEquipo.estado === 'Activo') {  // Ya es activo no debe ingresar por aca
          this.#dialogoService.info(
            'Usted ya forma parte del equipo',
            {
              linea2: 'No debe ingresar con este Link',
              titulo: 'Atención',
            }
          );
          return false; // ❌ Acceso denegado

        } else {  // Otro estado esta bloqueado
          this.#dialogoService.danger(
            'Usted ya no tiene acceso al equipo',
            {
              linea2: 'Comuníquese con el Administrador',
              linea3: '¿O prefiere crear su propia empresa?',
              titulo: 'Atención',
            }
          );
          return false; // ❌ Acceso denegado
        }
        
      } else {  // Es invitado
          return true; // ✅ Acceso permitido        
      }  
    }
  }

  private async _analizaUsuario(usuario: any, idCuenta: string, token: string): Promise<boolean> {

    let datos: Usuarios

    // 1 Analiza si es o no nuevo, es decir si ya existe
    this._usuarioRef = doc(this._db, this._usuarioService.coleccionUsuarios, usuario.uid)
    const verificaUsuario = await getDoc(this._usuarioRef)

    if (verificaUsuario.exists()) {    // Si existe

      // 2a Existe - Analisis de idCuenta
      const usuarioExistente = verificaUsuario.data() as Usuarios;
      if (usuarioExistente.idCuenta !== idCuenta) {    // Ya es usuario en otra cuenta

        this.#dialogoService.standard(
          'Con esta cuenta de Google usted ya usuario en otra empresa',
          {
            linea2: 'Para unirse a esta organización, inicie sesión con una cuenta distinta',
            linea3: 'y vuelva a hacer clic en el enlace de invitación recibido por correo.',
            titulo: 'Atención',
          }
        );
        return false; // ❌ Acceso denegado

      } else { // Si ya existe el usuario y la cuenta es la misma evidentemente ha sido re-invitado

        datos = {   
          ...usuarioExistente,
          foto: usuario.photoURL.trim(),  
          fechaUltimoIngreso: new Date(),
          sesion:  DipsUtils.generateGUID(),
          onLine: true,
          estado: 'Activo'  //? seguramente el estado no es Activo pero como ha sido re-invitado hay que activarlo
       
        }

        // Guarda Usuario
        await this._salvaUsuario(datos)
        return true; // ✅ Acceso permitido 
      }  

    } else { // Usuario no existe es un ingreso normal - hay que crearlo

      // busca cuenta
      const cuentaRef = doc(this._db, this._usuarioService.coleccionCuentas, idCuenta)
      const verificaCuenta = await getDoc(cuentaRef)
      
      if (!verificaCuenta.exists()) {    // Si no existe la cuenta
        this.#alertasService.danger('La cuenta asociada a este usuario no existe','', 3000, true);
        return false; // ❌ Acceso denegado
      }    
      const datosCuenta = verificaCuenta.data() as Cuentas;
      datos = {
        uid: usuario.uid,
        token: token,  // id de Equipo
        nombre: usuario.displayName || '',
        email: usuario.email,
        busqueda: DipsUtils.buscaNombreMail(usuario.displayName, usuario.email),
        foto: usuario.photoURL ? usuario.photoURL.trim() : '',
        tipoAdmin: false,
        rol: '',

        // Cuenta asociada
        idCuenta: idCuenta,
        emailCuenta: datosCuenta.email,
        estado: 'Activo',

        // Generales    
        fechaCreacion: new Date(),
        fechaUltimoIngreso: new Date(),
        // fechaVencimiento: this.sumarDias(new Date(usuario.metadata.creationTime), 30),
        sesion:  DipsUtils.generateGUID(),
        sucursal: 'central',
        onLine: true,
      }      

      // Guarda Usuario
      await this._salvaUsuario(datos)
      return true; // ✅ Acceso permitido 
    }  

  }

  private async _salvaUsuario(usuario: any) {

    // Salva Usuario
    await setDoc(this._usuarioRef, usuario);

    // Actualiza Equipo
    const actualizaEquipo = {
      ...this._datosEquipo,

      nombre: usuario.nombre,
      email: usuario.email,
      foto: usuario.foto,
      estado: usuario.estado,
      sucursal: usuario.sucursal,
      onLine: usuario.onLine  
  
    }

    await setDoc(this._equipoRef, actualizaEquipo); 

    // Actualiza datos en servicio y local  
    this._usuarioService.setUsuario(usuario) // salva usuario nuevo
    this._actualizaLocal(usuario)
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


}  
