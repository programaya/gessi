import { Component } from '@angular/core';
import { CommonModule, NgClass, ViewportScroller } from '@angular/common';
import { RouterOutlet, Router, Event, NavigationEnd } from '@angular/router';
import { SidebarComponent } from '@comun/sidebar/sidebar.component'
import { HeaderComponent } from '@comun/header/header.component';
import { FooterComponent } from '@comun/footer/footer.component';
import { CustomizerSettingsComponent } from './perfil/customizer-settings/customizer-settings.component';
import { CustomizerSettingsService } from './perfil/customizer-settings/customizer-settings.service';
import { ToggleService } from '@comun/sidebar/toggle.service';

import { AutentificacionService } from './authentication/autentificacion.service';
import { User } from '@angular/fire/auth';
import { enableLogging } from '@angular/fire/database';
import { StorageService, Local } from '@serv/localStorage/localStorage.service'
import { DipsUsuarioService } from '@serv/usuario/usuario.service';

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

    // Title
    title = 'Gessi';

    // isSidebarToggled
    isSidebarToggled = false;

    // no disponible aun
    noDisponibleAun = false;  //! ATENCION SOLO DURANTE EL DESARROLLO LUEGO EN FALSE

    constructor(
        public router: Router,
        private toggleService: ToggleService,
        private viewportScroller: ViewportScroller,
        public themeService: CustomizerSettingsService,
        private _autentifica: AutentificacionService,
        private _usuarioService: DipsUsuarioService,

        private _local: StorageService
    ) {
        this.router.events.subscribe((event: Event) => {
            if (event instanceof NavigationEnd) {
                // Scroll to the top after each navigation end
                this.viewportScroller.scrollToPosition([0, 0]);
            }
        });
        
        this.toggleService.isSidebarToggled$.subscribe(isSidebarToggled => {
            this.isSidebarToggled = isSidebarToggled;
        });

        if (this.noDisponibleAun) {  //? SOLO CUANDO NO ESTA DISPONIBLE
  
            this.router.navigate(['coming-soon'], {
                replaceUrl: true,           // Reemplaza la URL actual en el historial
                queryParamsHandling: 'preserve' // Mantiene los parámetros de la URL
              });

        } else {
            // Identificacion de Usuario
            this._usuarioService.usuarioUID$.subscribe((usuarioID: any) => {

                    if (usuarioID == '') {                   // Usuario Nulo
                        // si es nulo da la bienvenida
                        this.router.navigate(['sesion/login'])
    
                    } 

                }) 

        }   
    }

}