import { Routes } from '@angular/router';
import { SesionGuard } from '@sesion/guard/sesion.guard';

//Comun
import { NotFoundComponent } from '@comun/not-found/not-found.component';
import { StarterComponent } from './starter/starter.component';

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

import { PerfilUsuarioComponent } from './perfil/usuario/perfil.component';
import { PerfilNegocioComponent } from './perfil/negocio/perfil.component';
//import { GoogleDriveComponent } from './google/google.component';


export const routes: Routes = [

    //Inicio
//    {path: '', component: SignInComponent},
    
    //Paginas
    {path: 'starter', component: StarterComponent, canActivate: [SesionGuard]},
 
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

    //Google
    // {
    //     path: 'google', 
    //     component: GoogleDriveComponent,
    //     canActivate: [SesionGuard]
    // },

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
        // children: [
        //     {path: '', component: PerfilComponent},
        //     {path: 'negocio', component: PerfilNegocioComponent},
 
 
        // ]
    },

    //Perfil Negocio
    {
        path: 'perfilNegocio', 
        component: PerfilNegocioComponent,
        canActivate: [SesionGuard],
        // children: [
        //     {path: '', component: PerfilComponent},
        //     {path: 'negocio', component: PerfilNegocioComponent},
 
 
        // ]
    },

    //? Agregar aca nuevas paginas componentes

    {path: '**', component: NotFoundComponent} // This line will remain down from the whole pages component list
];
