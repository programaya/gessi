import { Injectable } from '@angular/core';
import { Auth, 
         GoogleAuthProvider, 
         signInWithPopup, 
         onAuthStateChanged } from '@angular/fire/auth';
import { Firestore, 
         collection, 
         query, 
         where, 
         getDocs, 
         getDoc, 
         doc } from '@angular/fire/firestore';
import { Router } from '@angular/router';

//Bases
import { Usuarios, 
         Cuentas } from '@dbTabla/cuenta.model' 

import { DipsUsuarioService } from '@serv/usuario/usuario.service'


export interface AuthResult {
  success: boolean;
  user?: any;
  error?: string;
  errorCode?: string;
}

@Injectable({ providedIn: 'root' })
export class SesionService {

  constructor(
    private _auth: Auth,
    private _usuarioService: DipsUsuarioService,
    private _db: Firestore,
    private router: Router
  ) {
//     onAuthStateChanged(auth, async (user) => {
//       if (user) {
//         this.usuarioActual = user;
//         const empresas = await this.obtenerEmpresasDelUsuario(user.uid);
//         if (empresas.length > 0) {
//           // Puedes guardar empresa activa en localStorage
//           const empresaId = empresas[0].id; // o elegir
// //          localStorage.setItem('empresaId', empresaId);
//           this.router.navigate(['/dashboard']);
//         } else {
// //          this.router.navigate(['/sin-acceso']);
//         }
//       } else {
//         this.router.navigate(['sesion/login']);
//       }
//     });
  }

  async loginConGoogle(): Promise<AuthResult> {

    try {
      const result = await signInWithPopup(this._auth, new GoogleAuthProvider());

      console.log('¡Inicio de sesión exitoso!', result.user)

      if (result.user) {
        // Analiza si es o no nuevo, es decir si ya existe
        const verificaUsuario = await getDoc(doc(this._db, this._usuarioService.coleccionUsuarios, result.user.uid))
      
        if (!verificaUsuario) {
          // Primer login - crear empresa
          await this.createCompanyForUser(result.user);
        } else {
          // Usuario existente - actualizar último login
          await this.userService.updateLastLogin(result.user.uid);
        }
      }
      
      return {
        success: true,
        user: result.user
      };

    } catch (error: any) {
      console.error('Error en autenticación:', error);
      
      // Manejo específico de errores
      switch (error.code) {
        case 'auth/popup-closed-by-user':
          return {
            success: false,
            error: 'Inicio de sesión cancelado por el usuario',
            errorCode: 'popup-closed'
          };
        
        case 'auth/cancelled-popup-request':
          return {
            success: false,
            error: 'Solicitud de inicio de sesión cancelada',
            errorCode: 'popup-cancelled'
          };
        
        case 'auth/popup-blocked':
          return {
            success: false,
            error: 'Ventana emergente bloqueada. Por favor, permite las ventanas emergentes',
            errorCode: 'popup-blocked'
          };
        
        case 'auth/network-request-failed':
          return {
            success: false,
            error: 'Error de red. Verifica tu conexión a internet',
            errorCode: 'network-error'
          };
        
        case 'auth/internal-error':
          return {
            success: false,
            error: 'Error interno del sistema. Por favor, intenta nuevamente',
            errorCode: 'internal-error'
          };
        
        case 'auth/account-exists-with-different-credential':
          return {
            success: false,
            error: 'Ya existe una cuenta con este correo electrónico. Usa otro método de inicio de sesión',
            errorCode: 'account-exists'
          };
        
        default:
          return {
            success: false,
            error: 'Error desconocido en el inicio de sesión',
            errorCode: 'unknown-error'
          };
      }
    }

  }  
  //   async googleSignIn(): Promise<any> {
//     try {
//       const provider = new GoogleAuthProvider();
//       const result = await this.afAuth.signInWithPopup(provider);
      
//       if (result.user) {
//         // Verificar si el usuario ya tiene una empresa
//         const userDoc = doc(this.firestore, `users/${result.user.uid}`);
//         const userData: any = await docData(userDoc).toPromise();
        
//         if (!userData) {
//           // Primer login - crear empresa
//           await this.createCompanyForUser(result.user);
//         } else {
//           // Usuario existente - actualizar último login
//           await this.userService.updateLastLogin(result.user.uid);
//         }
//       }
      
//       return result;
//     } catch (error) {
//       console.error('Error en autenticación Google:', error);
//       throw error;
//     }
//   }


  // async obtenerEmpresasDelUsuario(uid: string) {
  //   const q = query(
  //     collection(this.firestore, 'miembros'),
  //     where('__name__', '==', uid) // búsqueda compleja: mejor índice o Cloud Function
  //   );
  //   // Mejor: tener una colección `usuarios/{uid}/empresas` para búsquedas rápidas
  //   const snapshot = await getDocs(q);
  //   return snapshot.docs.map(d => ({ id: d.ref.parent.parent?.id, ...d.data() }));
  // }
}

// async loginConGoogle() {
//   try {
//     await signInWithPopup(this.auth, new GoogleAuthProvider());
//     // Redirigir a dashboard
//     this.router.navigate(['/dashboard']);
//   } catch (error) {
//     console.error('Error en login', error);
//   }
// }






// import { Injectable } from '@angular/core';
// import { AngularFireAuth } from '@angular/fire/compat/auth';
// import { GoogleAuthProvider, User } from 'firebase/auth';
// import { doc, docData, Firestore, setDoc } from '@angular/fire/firestore';
// import { switchMap, of, BehaviorSubject } from 'rxjs';
// import { CompanyService } from './company.service';
// import { UserService } from './user.service';

// @Injectable({
//   providedIn: 'root'
// })
// export class AuthService {
//   private currentUserSubject = new BehaviorSubject<any>(null);
//   public currentUser$ = this.currentUserSubject.asObservable();

//   constructor(
//     private afAuth: AngularFireAuth,
//     private firestore: Firestore,
//     private companyService: CompanyService,
//     private userService: UserService
//   ) {
//     this.afAuth.authState.subscribe(user => {
//       this.currentUserSubject.next(user);
//     });
//   }

//   async googleSignIn(): Promise<any> {
//     try {
//       const provider = new GoogleAuthProvider();
//       const result = await this.afAuth.signInWithPopup(provider);
      
//       if (result.user) {
//         // Verificar si el usuario ya tiene una empresa
//         const userDoc = doc(this.firestore, `users/${result.user.uid}`);
//         const userData: any = await docData(userDoc).toPromise();
        
//         if (!userData) {
//           // Primer login - crear empresa
//           await this.createCompanyForUser(result.user);
//         } else {
//           // Usuario existente - actualizar último login
//           await this.userService.updateLastLogin(result.user.uid);
//         }
//       }
      
//       return result;
//     } catch (error) {
//       console.error('Error en autenticación Google:', error);
//       throw error;
//     }
//   }

//   private async createCompanyForUser(user: User): Promise<void> {
//     // Crear empresa
//     const company = await this.companyService.createCompany({
//       name: `${user.displayName}'s Company`,
//       description: 'New company',
//       adminId: user.uid
//     });

//     // Crear registro de usuario
//     await this.userService.createUser({
//       uid: user.uid,
//       email: user.email!,
//       displayName: user.displayName!,
//       photoURL: user.photoURL!,
//       companyId: company.id,
//       role: 'admin',
//       invitedBy: user.uid
//     });
//   }

//   signOut(): Promise<void> {
//     return this.afAuth.signOut();
//   }
// }