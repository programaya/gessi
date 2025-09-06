import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FacturaRoutingModule } from './factura-routing.module';

// basedatos
import { AngularFirestoreModule } from '@angular/fire/firestore';

// MATERIAL
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSortModule } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';


import { MatPaginatorPersonal } from '../../../@dips/funciones/dips.paginator';

// Componentes Principales
import { FactBaseComponent } from './bases/fact-base/fact-base.component';
import { FactContenidoComponent } from './contenido/fact-contenido/fact-contenido.component';
import { FactLeftSidenavComponent } from './sidenav/fact-left-sidenav/fact-left-sidenav.component';
import { FactRightSidenavComponent } from './sidenav/fact-right-sidenav/fact-right-sidenav.component';

// Paneles
import { FactPanel1Component } from './sidenav/fact-right-sidenav/panel1/panel1.component';
import { FactPanelCliComponent } from './sidenav/fact-left-sidenav/panel-cli/panel-cli.component';
import { FactPanelProdComponent } from './sidenav/fact-left-sidenav/panel-prod/panel-prod.component';
import { FactPanelBuscacliComponent } from './sidenav/fact-left-sidenav/panel-buscacli/panel-buscacli.component';

// Componentes secundarios
import { FactProdFormComponent } from './componentes/producto/fact-prod-form/fact-prod-form.component';
import { FactDetalleComponent } from './componentes/producto/fact-detalle/fact-detalle.component';
import { FactPrecioListComponent } from './componentes/precio/precio-list/precio-list.component';
import { FactClienteFormComponent } from './componentes/cliente/cliente-form/cliente-form.component';
import { FactClienteListComponent } from './componentes/cliente/cliente-list/cliente-list.component';

// Servicios
import { ArticulosDatabase } from '../../firebase/datos/articulos/articulos.database';
import { FactItemsService } from './services/items.service';
import { FactClienteService } from './services/cliente.service';

// DIPS
import { DipsSharedModule } from '../../../@dips/shared.module';
import { DipsConfirmDialogModule } from '../../../@dips/components';

// @matheo/dataSource
import { FlexLayoutModule } from '@angular/flex-layout';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDataSourceModule } from '@matheo/datasource';



@NgModule({
  declarations: [

    // Componentes Principales
    FactBaseComponent, 
    FactContenidoComponent, 
    FactLeftSidenavComponent, 
    FactRightSidenavComponent, 

    // Paneles
    FactPanelProdComponent,
    FactPanel1Component, 
    FactPanelCliComponent,

    // Componentes Secundarios
    FactProdFormComponent, 
    FactDetalleComponent, 
    FactPrecioListComponent, 
    FactClienteFormComponent, 
    FactPanelBuscacliComponent, 
    FactClienteListComponent,

  ],

  imports: [
    CommonModule,
    FacturaRoutingModule,
    
    // basedatos
    AngularFirestoreModule,

    //MATERIAL
    MatSidenavModule,
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSortModule,
    MatPaginatorModule,
    MatSelectModule,
    MatExpansionModule,
    MatTooltipModule,
    MatSlideToggleModule,

    // DIPS
    DipsSharedModule,
    DipsConfirmDialogModule,

    // @matheo/dataSource
    MatDataSourceModule,
    FlexLayoutModule,
    ReactiveFormsModule,
 
  ],

  providers:[
    { provide: MatPaginatorIntl, useClass: MatPaginatorPersonal},
    ArticulosDatabase,
    FactItemsService,
    FactClienteService
  ],

})
export class FacturaModule { }
