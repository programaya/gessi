import { Routes } from '@angular/router';

// Guards
import { SesionGuard } from '@sesion/guard/sesion.guard';
import { PerfilCredencialGuard } from '@serv/guard/perfil-credencial.guard';

//Comun
import { NotFoundComponent } from '@comun/not-found/not-found.component';

// Sesion
import { SesionComponent } from '@sesion/sesion.component';
import { LoginComponent } from '@sesion/login/login.component';

//Stock
import { StockPageComponent } from './stock/stock-page.component';
import { ProductosListComponent } from './stock/productos-list/productos-list.component';
import { ProductosFormComponent } from './stock/productos-form/productos-form.component';

// Factura Electronica
import { FacElecPageComponent } from './facturaElectronica/fe-page.component';
import { CertUploadComponent } from './facturaElectronica/certUpload/certUpload.component';
import { FEComponent } from './facturaElectronica/fe/fe.component';
import { FacturaPageComponent } from './factura/factura-page.component';
import { FacturacionComponent } from './factura/emitir/factura-emite.component';
import { PricingPageComponent } from './pricing-page/pricing-page.component';

// Perfil
import { PerfilUsuarioComponent } from './perfil/usuario/perfil.component';
import { PerfilUsuarioDatosComponent } from './perfil/usuario/perfil-form/perfil-form.component';
import { PerfilNegocioComponent } from './perfil/negocio/perfil-negocio.component';
import { NegocioDatosComponent } from './perfil/negocio/negocio-datos/negocio-datos.component';

// Paginas
import { StarterComponent } from './paginas/starter/starter.component';
import { ComingSoonPageComponent } from './paginas/coming-soon-page/coming-soon-page.component';
import { CustomizerSettingsComponent } from './perfil/customizer-settings/customizer-settings.component';
import { NegocioCertificadoComponent } from './perfil/negocio/negocio-certificado/negocio-certificado.component';

// Usuarios
import { UsuariosComponent } from './perfil/usuarios/usuarios.component';
import { EquipoComponent } from './perfil/usuarios/equipo/equipo.component';
import { InvitacionComponent } from './perfil/usuarios/equipo/invitacion/invitacion.component';



export const routes: Routes = [

    //Inicio
//    {path: '', component: SignInComponent},
    
    //Paginas
    {path: '', component: StarterComponent, canActivate: [SesionGuard]},
    {path: 'coming-soon', component: ComingSoonPageComponent},
    {path: 'tema', component: CustomizerSettingsComponent, canActivate: [SesionGuard]},
  
    //Sesion
    {
        path: 'sesion',
        component: SesionComponent,
        children: [
            {path: 'login', component: LoginComponent},
            // {path: 'sign-in', component: SignInComponent},
            // {path: 'sign-up', component: SignUpComponent},
            // {path: 'forgot-password', component: ForgotPasswordComponent},
            // {path: 'lock-screen', component: LockScreenComponent},
            // {path: 'confirm-email/:reset', component: ConfirmEmailComponent},
            // {path: 'logout', component: LogoutComponent}
        ]
    },

    // //Auth
    // {
    //     path: 'sesion',
    //     component: AuthenticationComponent,
    //     children: [
    //         {path: 'sign-in', component: SignInComponent},
    //         {path: 'sign-up', component: SignUpComponent},
    //         {path: 'forgot-password', component: ForgotPasswordComponent},
    //         {path: 'lock-screen', component: LockScreenComponent},
    //         {path: 'confirm-email/:reset', component: ConfirmEmailComponent},
    //         {path: 'logout', component: LogoutComponent}
    //     ]
    // },
    {
        path: 'stock',
        component: StockPageComponent,
        canActivate: [SesionGuard],
        children: [
            //{path: '', component: EProductsGridComponent},
            {path: 'productos', component: ProductosListComponent},
            // {path: 'product-details', component: EProductDetailsComponent},
            // {path: 'create-product', component: ECreateProductComponent},
            {path: 'edita-producto/:id', component: ProductosFormComponent},
 
        ]
    },

    // Factura
    {
        path: 'factura',
        component: FacturaPageComponent,
        canActivate: [SesionGuard],
        children: [
            {path: 'emitir', component: FacturacionComponent},
        ]
    },

    // Factura Electronica
    {
        path: 'fe',
        component: FacElecPageComponent,
        canActivate: [SesionGuard],
        children: [
            {path: 'upload', component: CertUploadComponent},
            {path: 'accion', component: FEComponent}
        ]
    },        
    
    //Precios
    {
        path: 'pricing-page', 
        component: PricingPageComponent,
        canActivate: [SesionGuard]
    },

    //Perfil Usuario
    {
        path: 'perfilUsuario', 
        component: PerfilUsuarioComponent,
        canActivate: [SesionGuard],
        children: [
            {path: '', component: PerfilUsuarioDatosComponent},
        //     {path: 'negocio', component: PerfilNegocioComponent},
 
 
        ]
    },

    //Perfil Negocio
    {
        path: 'perfilNegocio', 
        component: PerfilNegocioComponent,
        canActivate: [SesionGuard],
            children: [
                {path: '', component: NegocioDatosComponent},
                {path: 'datos', component: NegocioDatosComponent},
                {path: 'certificado', component: NegocioCertificadoComponent, canActivate: [PerfilCredencialGuard]},
 
 
            ]
    },

    //Usuarios Equipo
    {
        path: 'usuarios', 
        component: UsuariosComponent,
        canActivate: [SesionGuard],
        children: [
            {path: '', component: EquipoComponent},  
  //          {path: 'invitacion', component: InvitacionComponent},
    
    
        ]
    },
    
    //? Agregar aca nuevas paginas componentes

    {path: '**', component: NotFoundComponent} // This line will remain down from the whole pages component list
];
