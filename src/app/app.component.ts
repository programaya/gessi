// import { Component } from '@angular/core';
// import { CommonModule, NgClass, ViewportScroller } from '@angular/common';
// import { RouterOutlet, Router, Event, NavigationEnd } from '@angular/router';
// import { SidebarComponent } from '@comun/sidebar/sidebar.component'
// import { HeaderComponent } from '@comun/header/header.component';
// import { FooterComponent } from '@comun/footer/footer.component';
// import { CustomizerSettingsComponent } from './perfil/customizer-settings/customizer-settings.component';
// import { CustomizerSettingsService } from './perfil/customizer-settings/customizer-settings.service';
// import { ToggleService } from '@comun/sidebar/toggle.service';

// import { AutentificacionService } from './authentication/autentificacion.service';
// import { User } from '@angular/fire/auth';
// import { enableLogging } from '@angular/fire/database';
// import { StorageService, Local } from '@serv/localStorage/localStorage.service'
// import { DipsUsuarioService } from '@serv/usuario/usuario.service';
// import { SwUpdate } from '@angular/service-worker';

// @Component({
//     selector: 'app-root',
//     imports: [
//         RouterOutlet, 
//         CommonModule, 
//         SidebarComponent, 
//         HeaderComponent, 
//         FooterComponent, 
//         CustomizerSettingsComponent, 
//         NgClass],

//     templateUrl: './app.component.html',
//     styleUrl: './app.component.scss'
// })
// export class AppComponent {

//     // Title
//     title = 'Gessi';

//     // isSidebarToggled
//     isSidebarToggled = false;

//     // no disponible aun
//     noDisponibleAun = false;  //! ATENCION SOLO DURANTE EL DESARROLLO LUEGO EN FALSE

//     constructor(
//         public router: Router,
//         private toggleService: ToggleService,
//         private viewportScroller: ViewportScroller,
//         public themeService: CustomizerSettingsService,
//         private _autentifica: AutentificacionService,
//         private _usuarioService: DipsUsuarioService,
//         private _swUpdate: SwUpdate,

//         private _local: StorageService
//     ) {
//         console.log("Ruta actual 1:", this.router.url)

//         this.router.events.subscribe((event: Event) => {

//             if (event instanceof NavigationEnd) {
//                 // Scroll to the top after each navigation end
//                 this.viewportScroller.scrollToPosition([0, 0]);
//             }
//         });

//         console.log("Ruta actual 2:", this.router.url)

//         // Service Worker
//         if (this._swUpdate.isEnabled) {
//             this._swUpdate.versionUpdates.subscribe(event => {
//               if (event.type === 'VERSION_READY') {
//                 console.log('Nueva versión disponible, actualizando...');
//                 window.location.reload();
//               }
//             });
//         }
        
//         this.toggleService.isSidebarToggled$.subscribe(isSidebarToggled => {
//             this.isSidebarToggled = isSidebarToggled;
//         });

//         if (this.noDisponibleAun) {  //? SOLO CUANDO NO ESTA DISPONIBLE
  
//             this.router.navigate(['coming-soon'], {
//                 replaceUrl: true,           // Reemplaza la URL actual en el historial
//                 queryParamsHandling: 'preserve' // Mantiene los parámetros de la URL
//               });

//         } else {
//             // Identificacion de Usuario
//             this._usuarioService.usuarioUID$.subscribe((usuarioID: any) => {

//                 // Obtener la ruta actual
//                 const currentRoute = this.router.url;

//                 console.log("Ruta actual:", currentRoute)
                
//                 // Si es la ruta de invitación, no hacer nada
//                 if (currentRoute === '/invitacion' || currentRoute.startsWith('/invitacion/')) {
//                     return; // No ejecutar la redirección
//                 }

//                 if (usuarioID == '') {                   // Usuario Nulo
//                     // si es nulo da la bienvenida
//                     this.router.navigate(['sesion/login'])

//                 } 

//             }) 

//         }   
//     }

// }

import { Component } from '@angular/core';
import { CommonModule, NgClass, ViewportScroller } from '@angular/common';
import { RouterOutlet, Router, Event, NavigationEnd } from '@angular/router';
import { SidebarComponent } from '@comun/sidebar/sidebar.component'
import { HeaderComponent } from '@comun/header/header.component';
import { FooterComponent } from '@comun/footer/footer.component';
import { CustomizerSettingsComponent } from './perfil/customizer-settings/customizer-settings.component';
import { CustomizerSettingsService } from './perfil/customizer-settings/customizer-settings.service';
import { ToggleService } from '@comun/sidebar/toggle.service';

//import { AutentificacionService } from './authentication/autentificacion.service';
import { User } from '@angular/fire/auth';
import { enableLogging } from '@angular/fire/database';
import { StorageService, Local } from '@serv/localStorage/localStorage.service'
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { SwUpdate } from '@angular/service-worker';

@Component({
    selector: 'app-root',
    imports: [
        RouterOutlet, 
        CommonModule, 
        SidebarComponent, 
        HeaderComponent, 
        FooterComponent, 
        CustomizerSettingsComponent, 
        NgClass],

    templateUrl: './app.component.html',
    styleUrl: './app.component.scss'
})
export class AppComponent {

    title = 'Gessi';
    isSidebarToggled = false;
    noDisponibleAun = false;

    constructor(
        public router: Router,
        private toggleService: ToggleService,
        private viewportScroller: ViewportScroller,
        public themeService: CustomizerSettingsService,
      //  private _autentifica: AutentificacionService,
        private _usuarioService: DipsUsuarioService,
        private _swUpdate: SwUpdate,
        private _local: StorageService
    ) {
        // Service Worker
        if (this._swUpdate.isEnabled) {
            this._swUpdate.versionUpdates.subscribe(event => {
              if (event.type === 'VERSION_READY') {
                console.log('Nueva versión disponible, actualizando...');
                window.location.reload();
              }
            });
        }
        
        this.toggleService.isSidebarToggled$.subscribe(isSidebarToggled => {
            this.isSidebarToggled = isSidebarToggled;
        });

        // VERIFICACIÓN DE RUTA Y AUTENTICACIÓN
        if (this.noDisponibleAun) {
            this.router.navigate(['coming-soon'], {
                replaceUrl: true,
                queryParamsHandling: 'preserve'
            });
        } else {
            // ESCUCHAR EL EVENTO DE NAVEGACIÓN PARA OBTENER LA RUTA CORRECTA
            this.router.events.subscribe((event: Event) => {
                if (event instanceof NavigationEnd) {
                    // AHORA SÍ TENEMOS LA RUTA CORRECTA
                    const currentRoute = event.url;

                    // Scroll to the top after each navigation end
                    this.viewportScroller.scrollToPosition([0, 0]);
                    
                    // VERIFICAR SI ES RUTA DE INVITACIÓN
                    if (currentRoute === '/invitacion' || 
                        currentRoute.startsWith('/invitacion/')) {
                        console.log("Ruta de invitación detectada, omitiendo autenticación");
                        return; // NO HACER NADA, PERMITIR ACCESO
                    }

                    // VERIFICAR SI ES RUTA ES LEGAL
                    if (currentRoute === '/legal-page') {
                        console.log("Ruta Legal, omitiendo autenticación");
                        return; // NO HACER NADA, PERMITIR ACCESO
                    }

                    // SI NO ES RUTA DE INVITACIÓN, VERIFICAR AUTENTICACIÓN
                    this._usuarioService.usuarioUID$.subscribe((usuarioID: any) => {
                        if (usuarioID == '') {
                            this.router.navigate(['sesion/login'])
                        }
                    });
                }
            });
        }
    }
}