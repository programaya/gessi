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
            // {path: 'orders', component: EOrdersComponent},
            // {path: 'order-details', component: EOrderDetailsComponent},
            // {path: 'create-order', component: ECreateOrderComponent},
            // {path: 'order-tracking', component: EOrderTrackingComponent},
            // {path: 'customers', component: ECustomersComponent},
            // {path: 'customer-details', component: ECustomerDetailsComponent},
            // {path: 'cart', component: ECartComponent},
            // {path: 'checkout', component: ECheckoutComponent},
            // {path: 'sellers', component: ESellersComponent},
            // {path: 'seller-details', component: ESellerDetailsComponent},
            // {path: 'create-seller', component: ECreateSellerComponent},
            // {path: 'refunds', component: ERefundsComponent},
            // {path: 'categories', component: ECategoriesComponent},
            // {path: 'create-category', component: ECreateCategoryComponent},
            // {path: 'edit-category', component: EEditCategoryComponent},
            // {path: 'reviews', component: EReviewsComponent}
        ]
    },
    

    //? Agregar aca nuevas paginas componentes

    {path: '**', component: NotFoundComponent} // This line will remain down from the whole pages component list
];