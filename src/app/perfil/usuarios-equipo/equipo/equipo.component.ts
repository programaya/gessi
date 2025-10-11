import { NgIf } from '@angular/common';
import { Component, inject, OnInit, ViewChild } from '@angular/core';

// Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';

import { RouterLink } from '@angular/router';
import { SelectionModel } from '@angular/cdk/collections';

import { CustomizerSettingsService } from '../../customizer-settings/customizer-settings.service';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { InvitacionComponent } from './invitacion/invitacion.component';
import { Observable } from 'rxjs';
import { Equipo } from '@dbTabla/cuenta.model' 
import { MatSort } from '@angular/material/sort';
import { EquipoService } from '@base/src/app/DBase/firestore/equipo.service';

import { EmailService } from '@serv/email/email.service';
import { DipsUsuarioService } from '@base/src/app/common/service/usuario/usuario.service';
import { DipsUtils } from '@base/src/app/common/utils';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';

@Component({
    selector: 'app-equipo',
    imports: [
        MatCardModule, 
        MatMenuModule,
        MatButtonModule, 
        MatTableModule,        
        MatPaginatorModule,
        MatCheckboxModule, 
        MatTooltipModule,  
        MatIconModule,      
        RouterLink,  
        NgIf, 
    ],
    templateUrl: './equipo.component.html',
    styleUrl: './equipo.component.scss'
})
export class EquipoComponent implements OnInit{

    displayedColumns: string[] = ['nombre', 'email', 'tel', 'rol', 'estado', 'accion'];
    dataSource = new MatTableDataSource<Equipo>([]);

    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    // Filtros
    estadoFiltro: string = '';
    rolFiltro: string = '';

    invitacionDialogoRef?: MatDialogRef<InvitacionComponent>

    private emailService = inject(EmailService);
    private usuarioService = inject(DipsUsuarioService);
    private _alertaService = inject(DipsAlertaService);

    constructor(
        public themeService: CustomizerSettingsService,
        private _matDialog: MatDialog,
        private _equipoService: EquipoService,
    ) {}

    // -----------------------------------------------------------------------------------------------------
    //* Ciclo de Vida
    // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {
        this.cargarDatos();
    }

    ngAfterViewInit() {
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
    }

    // -----------------------------------------------------------------------------------------------------
    //* Funciones
    // -----------------------------------------------------------------------------------------------------
    cargarDatos(): void {
        this._equipoService.ListarTodo().subscribe((datos: Equipo[]) => {
            this.dataSource.data = datos;
        });
    }

    aplicarFiltros(): void {
        this._equipoService.listarEquipo(this.estadoFiltro, this.rolFiltro).subscribe((datos: Equipo[]) => {
            this.dataSource.data = datos;
            if (this.paginator) {
                this.paginator.firstPage();
            }
        });
    }

    limpiarFiltros(): void {
        this.estadoFiltro = '';
        this.rolFiltro = '';
        this.cargarDatos();
    }   

    invitar(): void {

        // arma modo
        this.invitacionDialogoRef = this._matDialog.open(InvitacionComponent,  {});

        // cuando cierra mensaje
        this.invitacionDialogoRef.afterClosed().subscribe(respuesta => {

            if ( !respuesta ) {
                console.log("respuesta NO", respuesta)

            } else {
                console.log("respuesta OK", respuesta)

                const token = DipsUtils.generateGUID();

                // Guardar en equipo
                const nuevoEquipo = new Equipo({
                    id: token,
                    nombre: respuesta.nombre,
                    email: respuesta.email,
                    estado: 'invitado',
                });

                this._equipoService.guardarEquipo(nuevoEquipo).then(() => {
                    // Enviar invitacion
                    this._enviarEmail(respuesta.email, respuesta.nombre, token);
                }).catch(error => {
                    console.error('❌ Error guardando equipo en Firestore:', error);
                    this._alertaService.danger('Error al guardar el nuevo usuario.','', 5000, true);

                });    
            }
        });  

    }    

    private _enviarEmail(email: string, nombre: string, token: string): void {
        const datosCuenta = this.usuarioService.getCuenta

        let empresa = datosCuenta.fantasia || datosCuenta.nombre

        this.emailService.enviarInvitacion({
            destinatario: email,
            nombreUsuario: nombre,
            nombreEmpresa: empresa!,
            idCuenta: datosCuenta.uid!, 
            token: token
        }).subscribe({
            next: (res) => this._alertaService.success('Se ha enviado un correo de invitación.','ri-mail-open-line', 5000, true),
            error: (err) => this._alertaService.danger('Error al enviar correo:','', 5000, true),
        });
    }

}
