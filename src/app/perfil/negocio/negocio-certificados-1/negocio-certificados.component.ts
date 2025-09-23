import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Componentes
import { CreaCertificadoComponent } from './crea-certificado/crea-certificado.component';
import { CabezaCertificadoComponent } from './cabeza-certificado/cabeza-certificado.component';
import { InfoCertificadoComponent } from './info-certificado/info-certificado.component';
import { SubeCertificadoComponent } from './sube-certificado/sube-certificado.component';

@Component({
    selector: 'app-negocio-certificados',
    imports: [
        RouterLink, 
        CabezaCertificadoComponent,
        CreaCertificadoComponent,
        InfoCertificadoComponent,
        SubeCertificadoComponent,
        
    ],
    templateUrl: './negocio-certificados.component.html',
    styleUrl: './negocio-certificados.component.scss'
})

export class NegocioCertificados1Component {

        constructor( ) {}
}
