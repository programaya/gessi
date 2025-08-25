import { Routes } from '@angular/router';

//Comun
import { NotFoundComponent } from '@comun/not-found/not-found.component';
import { StarterComponent } from './starter/starter.component';

//Auth
import { LogoutComponent } from '@sesion/logout/logout.component'
import { ConfirmEmailComponent } from '@sesion/confirm-email/confirm-email.component'
import { LockScreenComponent } from '@sesion/lock-screen/lock-screen.component'
import { ResetPasswordComponent } from '@sesion/reset-password/reset-password.component'
import { ForgotPasswordComponent } from '@sesion/forgot-password/forgot-password.component'
import { SignUpComponent } from '@sesion/sign-up/sign-up.component'
import { SignInComponent } from '@sesion/sign-in/sign-in.component'
import { AuthenticationComponent } from '@sesion/authentication.component'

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


export const routes: Routes = [

    //Inicio
//    {path: '', component: SignInComponent},
    
    //Paginas
    {path: 'starter', component: StarterComponent},
 
    //Auth
    {
        path: 'sesion',
        component: AuthenticationComponent,
        children: [
            {path: 'sign-in', component: SignInComponent},
            {path: 'sign-up', component: SignUpComponent},
            {path: 'forgot-password', component: ForgotPasswordComponent},
            {path: 'reset-password', component: ResetPasswordComponent},
            {path: 'lock-screen', component: LockScreenComponent},
            {path: 'confirm-email', component: ConfirmEmailComponent},
            {path: 'logout', component: LogoutComponent}
        ]
    },
    {
        path: 'stock',
        component: StockPageComponent,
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
        children: [
            {path: 'emitir', component: FacturacionComponent},
        ]
    },

    // Factura Electronica
    {
        path: 'fe',
        component: FacElecPageComponent,
        children: [
            {path: 'upload', component: CertUploadComponent},
            {path: 'accion', component: FEComponent}
        ]
    },        
    
    //Precios
    {path: 'pricing-page', component: PricingPageComponent},

    //? Agregar aca nuevas paginas componentes

    {path: '**', component: NotFoundComponent} // This line will remain down from the whole pages component list
];