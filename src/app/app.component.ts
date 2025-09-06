import { Component } from '@angular/core';
import { CommonModule, NgClass, ViewportScroller } from '@angular/common';
import { RouterOutlet, Router, Event, NavigationEnd } from '@angular/router';
import { SidebarComponent } from '@comun/sidebar/sidebar.component'
import { HeaderComponent } from '@comun/header/header.component';
import { FooterComponent } from '@comun/footer/footer.component';
import { CustomizerSettingsComponent } from './customizer-settings/customizer-settings.component';
import { CustomizerSettingsService } from './customizer-settings/customizer-settings.service';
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

    // Usuario
 //   usuarioActual: User | null = null;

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

        // Identificacion de Usuario
        this._usuarioService.usuarioUID$.subscribe((usuarioID: any) => {

 //               const datoLocal = this._local.getItem<Local>('gessi')
               
                if (usuarioID == '') {                   // Usuario Nulo
                    // if (datoLocal == null) {        // es nulo

                        
                        // si es nulo da la bienvenida
                        this.router.navigate(['sesion/login'])

                    // } else {
                        
                    //     if (datoLocal!['usuario'] == '') {

                    //         console.log("SIGN IN")
                    //         this.router.navigate(['sesion/sign-in'])

                    //     } else {

                    //         this.router.navigate(['sesion/lock-screen'])
                    //     }
                    // }   
                } 

            }) 
    }

}