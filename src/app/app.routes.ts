/** Rutas de Gessi: conserva módulos existentes y añade la gestión de Cta. Cte. con sesión requerida. */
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

// Gestión de Cta. Cte.
import { CtacteClienteComponent } from './ctacte-cliente/ctacte-cliente.component';

// CtaCte
import { CtaCteClienteComponent } from './ctacte VIEJO/cliente/ctacte-cliente.component';
import { CtaCteDashboardComponent } from './ctacte VIEJO/dashboard/ctacte-dashboard.component';
import { CtacteComponent } from './ctacte VIEJO/ctacte.component'

// Clientes
import { ClientesListComponent } from './clientes/clientes-list/clientes-list.component';
import { ClientesFormComponent } from './clientes/clientes-form/clientes-form.component';

// Factura Electronica
import { FacturaPageComponent } from './factura/factura-page.component';
import { ComprobanteEmiteComponent } from './factura/emitir/comprobante-emite.component';
import { PricingPageComponent } from './pricing-page/pricing-page.component';

// Perfil
import { PerfilUsuarioComponent } from './perfil/usuario/perfil.component';
import { PerfilUsuarioDatosComponent } from './perfil/usuario/perfil-form/perfil-form.component';
import { PerfilNegocioComponent } from './perfil/negocio/perfil-negocio.component';
import { NegocioDatosComponent } from './perfil/negocio/negocio-datos/negocio-datos.component';
import { NegocioCertificadoComponent } from './perfil/negocio/negocio-certificado/negocio-certificado.component';
import { NegocioOtroComponent } from './perfil/negocio/negocio-otro/negocio-otro.component';

// Paginas
import { StarterComponent } from './paginas/starter/starter.component';
import { ComingSoonPageComponent } from './paginas/coming-soon-page/coming-soon-page.component';
import { CustomizerSettingsComponent } from './perfil/customizer-settings/customizer-settings.component';
import { ConfirmaInvitacionComponent } from '@base/src/app/sesion/confirm-email/confirm-email.component';

// Usuarios
import { UsuariosComponent } from './perfil/usuarios-equipo/usuarios-equipo.component';
import { EquipoComponent } from './perfil/usuarios-equipo/equipo/equipo.component';
import { InvitacionComponent } from './perfil/usuarios-equipo/equipo/invitacion/invitacion.component';
import { LegalComponent } from './legal/legal.component';

//Caja
import { ArqueoComponent } from './caja/arqueo/arqueo.component';

//PDF Crear
import { PDFCrearComponent } from './pdfCrear/pdfCrear.component'
import { CajaListadoComponent } from './caja/listado/caja-listado.component';

export const routes: Routes = [

    //Inicio
    //    {path: '', component: SignInComponent},

    //Paginas
    { path: '', component: StarterComponent, canActivate: [SesionGuard] },
    { path: 'coming-soon', component: ComingSoonPageComponent },
    { path: 'tema', component: CustomizerSettingsComponent, canActivate: [SesionGuard] },
    { path: 'invitacion/:idCuenta/:token', component: ConfirmaInvitacionComponent },  // Invitado
    //    {path: 'invitacion', component: ConfirmaInvitacionComponent},  // Invitado

    //Sesion
    {
        path: 'sesion',
        component: SesionComponent,
        children: [
            { path: 'login', component: LoginComponent },
        ]
    },

    //Stock
    {
        path: 'stock',
        component: StockPageComponent,
        canActivate: [SesionGuard],
        children: [
            { path: 'productos', component: ProductosListComponent },
            { path: 'edita-producto/:id', component: ProductosFormComponent },

        ]
    },

    // Factura
    {
        path: 'factura',
        component: FacturaPageComponent,
        canActivate: [SesionGuard],
        children: [
            { path: 'emitir/:tipo', component: ComprobanteEmiteComponent },
        ]
    },

    // Clientes
    {
        path: 'clientes',
        canActivate: [SesionGuard],
        children: [
            { path: 'listado', component: ClientesListComponent },
            { path: 'edita-cliente/:id', component: ClientesFormComponent },

        ]
    },

    { path: 'ctacte-cliente', component: CtacteClienteComponent, canActivate: [SesionGuard] },

    // CtaCte
    {
        path: 'ctacte',
        canActivate: [SesionGuard],
        children: [
            { path: 'listado', component: CtaCteClienteComponent },
            { path: 'dashboard', component: CtaCteDashboardComponent },
            { path: 'ctacte', component: CtacteComponent }
        ]
    },

    //Precios
    {
        path: 'pricing-page',
        component: PricingPageComponent,
        canActivate: [SesionGuard]
    },

    // Caja
    {
        path: 'caja',
        canActivate: [SesionGuard],
        children: [
            { path: 'listado', component: CajaListadoComponent },
            { path: 'arqueo/:id', component: ArqueoComponent },
            { path: 'arqueo', component: ArqueoComponent },
        ]
    },

    //Legal
    {
        path: 'legal-page',
        component: LegalComponent
    },

    //PDF Crear
    {
        path: 'pdf-crear',
        component: PDFCrearComponent,
        canActivate: [SesionGuard]
    },

    //Perfil Usuario
    {
        path: 'perfilUsuario',
        component: PerfilUsuarioComponent,
        canActivate: [SesionGuard],
        children: [
            { path: '', component: PerfilUsuarioDatosComponent },
            //     {path: 'negocio', component: PerfilNegocioComponent},


        ]
    },

    //Perfil Negocio
    {
        path: 'perfilNegocio',
        component: PerfilNegocioComponent,
        canActivate: [SesionGuard],
        children: [
            { path: '', component: NegocioDatosComponent },
            { path: 'datos', component: NegocioDatosComponent },
            { path: 'certificado', component: NegocioCertificadoComponent, canActivate: [PerfilCredencialGuard] },
            { path: 'otros', component: NegocioOtroComponent, canActivate: [PerfilCredencialGuard] },


        ]
    },

    //Usuarios Equipo
    {
        path: 'usuarios',
        component: UsuariosComponent,
        canActivate: [SesionGuard],
        children: [
            { path: '', component: EquipoComponent },
            //          {path: 'invitacion', component: InvitacionComponent},


        ]
    },

    //? Agregar aca nuevas paginas componentes

    { path: '**', component: NotFoundComponent } // This line will remain down from the whole pages component list
];
