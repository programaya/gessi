/** Restringe la pantalla de herramientas al usuario administrador de la sesión. */
import { inject } from '@angular/core';
import { Auth, user } from '@angular/fire/auth';
import { doc, Firestore, getDoc } from '@angular/fire/firestore';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, first, from, map, of, switchMap } from 'rxjs';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';

/** Consulta el perfil correspondiente a la sesión para evitar confiar en el estado inicial del menú. */
export const AdministradorGuard: CanActivateFn = () => {
    const auth = inject(Auth);
    const db = inject(Firestore);
    const usuarios = inject(DipsUsuarioService);
    const router = inject(Router);

    return user(auth).pipe(
        first(),
        switchMap(actual => {
            if (!actual) return of(router.createUrlTree(['/sesion/login']));
            return from(getDoc(doc(db, usuarios.coleccionUsuarios, actual.uid))).pipe(
                map(perfil => perfil.exists() && perfil.data()['tipoAdmin'] === true
                    ? true : router.createUrlTree(['/'])),
                catchError(error => {
                    console.error('No se pudo comprobar el acceso a Herramientas.', error);
                    return of(router.createUrlTree(['/']));
                })
            );
        })
    );
};
