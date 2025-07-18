
/* 
Teoricamente este codigo fue mejorado por una ia para que sea mas robusto y con menos errores
*/

// import { Injectable } from '@angular/core';
// import { AngularFireAuth } from '@angular/fire/compat/auth';
// import firebase from '@firebase/app-compat';
// import { AngularFirestore } from '@angular/fire/compat/firestore';
// import { DipsUtils } from '../../@dips/utils';
// import { Router } from '@angular/router';
// import { Usuarios, Cuentas, UsuariosListadoRequest } from './cuenta.model';
// import { DipsUsuarioService } from 'src/@dips/services/usuario.service';
// import { PHPService } from 'src/app/php/servicio/php.service';
// import { DipsParametroService } from 'src/@dips/services/parametro/parametro.service';
// import { environment } from 'src/environments/environment';
// import { Observable, from, of } from 'rxjs';
// import { take, switchMap, catchError } from 'rxjs/operators';

// @Injectable({
//   providedIn: 'root'
// })
// export class AutentificacionService {
//   errorAuth: string = '';
//   confirmaEmail: string = '';
//   userDetalle: firebase.default.User | null = null;
//   coleccionUsuarios: string = '';
//   coleccionCuentas: string = '';

//   constructor(
//     private _router: Router,
//     private _afsAuth: AngularFireAuth,
//     private db: AngularFirestore,
//     private _dipsUsuarioService: DipsUsuarioService,
//     private _parametrosService: DipsParametroService,
//     private _phpService: PHPService
//   ) {
//     this.coleccionUsuarios = environment.production ? 'usuarios' : 'zTest-usuarios';
//     this.coleccionCuentas = environment.production ? 'cuentas' : 'zTest-cuentas';

//     // Escuchar cambios en el estado de autenticación
//     this._afsAuth.authState.subscribe(user => {
//       if (user && user.emailVerified) {
//         this.userDetalle = user;
//       } else {
//         this.userDetalle = null;
//       }
//     });
//   }

//   // -----------------------------------------------------------------------------------------------------
//   // @ Métodos de inicio de sesión / registro
//   // -----------------------------------------------------------------------------------------------------

//   async registroConMail(email: string, pass: string, nombre: string): Promise<void> {
//     try {
//       const { user } = await this._afsAuth.createUserWithEmailAndPassword(email, pass);
//       await user.updateProfile({ displayName: nombre });
//       await user.sendEmailVerification();
//       await this.actualizaUsuario(user, true);
//     } catch (e: any) {
//       this.errorAuth = e.code || 'Error desconocido';
//       throw new Error(e);
//     }
//   }

//   async inicioConMail(email: string, pass: string): Promise<void> {
//     try {
//       const result = await this._afsAuth.signInWithEmailAndPassword(email, pass);
//       if (!result.user?.emailVerified) {
//         this.errorAuth = 'no-Confirmado';
//         return;
//       }
//       await this.actualizaUsuario(result.user, false);
//     } catch (e: any) {
//       this.errorAuth = e.code || 'Error desconocido';
//       throw new Error(e);
//     }
//   }

//   async resetPassword(email: string): Promise<void> {
//     try {
//       await this._afsAuth.sendPasswordResetEmail(email);
//     } catch (e: any) {
//       this.errorAuth = e.code || 'Error desconocido';
//       throw new Error(e);
//     }
//   }

//   // -----------------------------------------------------------------------------------------------------
//   // @ Manejo de usuario actual
//   // -----------------------------------------------------------------------------------------------------

//   async userActual(): Promise<firebase.default.User | null> {
//     return await this._afsAuth.currentUser;
//   }

//   async userFinSesion(): Promise<void> {
//     const user = await this._afsAuth.currentUser;
//     if (user) {
//       await this.db.collection(this.coleccionUsuarios).doc(user.uid).update({
//         onLine: false,
//         sesion: null
//       });
//     }
//     await this._afsAuth.signOut();
//     this._phpService.token = undefined;
//     this._dipsUsuarioService.sesion = undefined;
//     this._router.navigate(['sesion/login']);
//   }

//   // -----------------------------------------------------------------------------------------------------
//   // @ Actualización de datos
//   // -----------------------------------------------------------------------------------------------------

//   async actualizaUsuario(user: firebase.default.User, nuevo: boolean): Promise<void> {
//     const uid = user.uid;
//     const sesion = DipsUtils.generateGUID();

//     const datos: Partial<Usuarios> = {
//       uid,
//       nombre: user.displayName,
//       email: user.email,
//       busqueda: this.generaClaves(user.displayName || '', user.email || ''),
//       foto: user.photoURL,
//       fechaCreacion: user.metadata.creationTime,
//       fechaUltimoIngreso: user.metadata.lastSignInTime,
//       sesion,
//       onLine: true
//     };

//     if (nuevo) {
//       datos.tipoAdmin = true;
//       datos.tipoEncargado = false;
//       datos.idCuenta = uid;
//       datos.emailCuenta = user.email;
//       datos.estado = 'Activo';
//       datos.fechaVencimiento = this.sumarDias(new Date(user.metadata.creationTime!), 30);
//     }

//     await this.db.collection<Usuarios>(this.coleccionUsuarios).doc(uid).set(datos, { merge: true });

//     if (nuevo) {
//       await this.actualizaCuenta(datos as Usuarios, nuevo);
//     }

//     this._dipsUsuarioService.sesion = sesion;
//   }

//   async actualizaCuenta(usuario: Usuarios, nuevo: boolean): Promise<void> {
//     const cuentaRef = this.db.collection<Cuentas>(this.coleccionCuentas).doc(usuario.idCuenta);

//     const datos: Partial<Cuentas> = {
//       nombre: usuario.nombre,
//       email: usuario.email,
//       foto: usuario.foto,
//       busqueda: this.generaClaves(usuario.nombre, usuario.email || '')
//     };

//     if (nuevo) {
//       datos.comparteCuenta = false;
//       datos.fechaCreacion = usuario.fechaCreacion;
//     }

//     await cuentaRef.set(datos, { merge: true });

//     if (nuevo) {
//       this._parametrosService.inicializa(usuario.idCuenta!);
//     }
//   }

//   // -----------------------------------------------------------------------------------------------------
//   // @ Busquedas
//   // -----------------------------------------------------------------------------------------------------

//   traeCuenta(idCuenta: string): Observable<any> {
//     return this.db.collection(this.coleccionCuentas).doc(idCuenta).snapshotChanges();
//   }

//   traeUsuario(idUsuario: string): Observable<any> {
//     return this.db.collection(this.coleccionUsuarios).doc(idUsuario).snapshotChanges();
//   }

//   buscaCuenta(mail: string): Observable<any> {
//     return this.db.collection(this.coleccionCuentas, ref => ref.where('email', '==', mail)).snapshotChanges();
//   }

//   listado(args?: UsuariosListadoRequest): Observable<any> {
//     return this.db.collection(this.coleccionUsuarios, (ref: any) => {
//       let query: any = ref;

//       if (args?.buscar) {
//         query = query.where('busqueda', 'array-contains', args.buscar.toLowerCase());
//       }

//       const orderBy = args?.orderBy || 'nombre';
//       const orderDir = args?.orderDir || 'asc';
//       query = query.orderBy(orderBy, orderDir);

//       if (args?.pageSize) {
//         const startAt = args.startAt || [];
//         const endAt = args.endAt || [];
//         query = query
//           .startAt(...startAt)
//           .endAt(...endAt)
//           .limit(args.pageSize);
//       }

//       return query;
//     }).snapshotChanges();
//   }

//   // -----------------------------------------------------------------------------------------------------
//   // @ Helpers
//   // -----------------------------------------------------------------------------------------------------

//   sumarDias(fecha: Date, dias: number): Date {
//     fecha.setDate(fecha.getDate() + dias);
//     return fecha;
//   }

//   generaClaves(nombre: string, email: string): string[] {
//     const campo1 = nombre.length > 0 ? nombre : '';
//     const campo3 = email.length > 0 ? email : '';
//     const claveNombre = DipsUtils.creaClaves(campo1);
//     const soloEmail = DipsUtils.creaClaves(campo3);
//     return [...new Set([...claveNombre, ...soloEmail])];
//   }
// }