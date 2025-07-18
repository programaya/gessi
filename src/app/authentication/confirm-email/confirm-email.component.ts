import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { CustomizerSettingsService } from '../../customizer-settings/customizer-settings.service';

@Component({
    selector: 'app-confirm-email',
    imports: [RouterLink, MatButtonModule],
    templateUrl: './confirm-email.component.html',
    styleUrl: './confirm-email.component.scss'
})
export class ConfirmEmailComponent {

    constructor(
        public themeService: CustomizerSettingsService
    ) {}

}

// export class MailConfirmComponent implements OnInit
// {

//     // Variables
//     usuario: any;
//     email: any

//     /**
//      * Constructor
//      *
//      * @param {DipsConfigService} _dipsConfigService
//      */
//     constructor(
//         private _dipsConfigService: DipsConfigService,
//         public _authService: AutentificacionService,
//         private _traductor: DipsTranslationLoaderService,
  
//     )
//     {
//         // Configure the layout
//         this._dipsConfigService.config = {
//             layout: {
//                 navbar   : {
//                     hidden: true
//                 },
//                 toolbar  : {
//                     hidden: true
//                 },
//                 footer   : {
//                     hidden: true
//                 },
//                 sidepanel: {
//                     hidden: true
//                 }
//             }
//         };

//         // Multi-idiomas
//         this._traductor.loadTranslations(espanol); // ejemplo this._translationLoader.loadTranslations(espanol, turkish);

  
//     }

//     ngOnInit() {

//         this.email = this._authService.confirmaEmail;
//     }

// }