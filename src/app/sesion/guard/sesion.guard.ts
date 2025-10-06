
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, take } from 'rxjs/operators';
import { SesionService } from '@sesion/service/sesion.service'
//import { DipsUsuarioService } from '@serv/usuario/usuario.service' 


export const SesionGuard: CanActivateFn = (route, state) => {
  const sesionService = inject(SesionService);
  const router = inject(Router);

  console.log('SesionGuard - Ruta solicitada:', state.url);

  return sesionService.corrienteUser$.pipe(
    take(1), // Tomamos solo el primer valor emitido (evita suscripciones largas en SSR)
    map(user => {
      console.log('SesionGuard - Usuario actual:', user);
      console.log('SesionGuard - Ruta:', state.url);
      if (user) {
        return true; // Permitir acceso
      } else {
        // Redirigir al login si no está autenticado
        return router.createUrlTree(['/sesion/login']);
      }
    })
  );
};