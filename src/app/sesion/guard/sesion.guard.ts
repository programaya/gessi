
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { first, map, take } from 'rxjs/operators';
import { user } from '@angular/fire/auth';
import { Auth } from '@angular/fire/auth';

export const SesionGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  return user(auth).pipe(
  //  take(1), // Tomamos solo el primer valor emitido (evita suscripciones largas en SSR)
    first(), // Tomamos solo el primer valor emitido (evita suscripciones largas en SSR)
    map(firebaseUser => {

      if (firebaseUser) {
        return true; // Permitir acceso
      } else {
        // Redirigir al login si no está autenticado
        return router.createUrlTree(['/sesion/login']);
      }
    })
  );
};