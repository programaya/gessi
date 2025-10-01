import { NgIf } from '@angular/common';
import { Component, ViewChild } from '@angular/core';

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
export class EquipoComponent {

    displayedColumns: string[] = ['customer', 'email', 'phone', 'status', 'action'];
    dataSource = new MatTableDataSource<PeriodicElement>(ELEMENT_DATA);
//    selection = new SelectionModel<PeriodicElement>(true, []);

//    @ViewChild(MatPaginator) paginator!: MatPaginator;



    /** Whether the number of selected elements matches the total number of rows. */
    // isAllSelected() {
    //     const numSelected = this.selection.selected.length;
    //     const numRows = this.dataSource.data.length;
    //     return numSelected === numRows;
    // }

    /** Selects all rows if they are not all selected; otherwise clear selection. */
    // toggleAllRows() {
    //     if (this.isAllSelected()) {
    //         this.selection.clear();
    //         return;
    //     }
    //     this.selection.select(...this.dataSource.data);
    // }

    /** The label for the checkbox on the passed row */
    // checkboxLabel(row?: PeriodicElement): string {
    //     if (!row) {
    //         return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
    //     }
    //     return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.customer + 1}`;
    // }

    // Search Filter
    // applyFilter(event: Event) {
    //     const filterValue = (event.target as HTMLInputElement).value;
    //     this.dataSource.filter = filterValue.trim().toLowerCase();
    // }

    invitacionDialogoRef?: MatDialogRef<InvitacionComponent>

    constructor(
        public themeService: CustomizerSettingsService,
        private _matDialog: MatDialog
    ) {}

    invitar(): void {

        // arma modo
        this.invitacionDialogoRef = this._matDialog.open(InvitacionComponent,  {});

        // cuando cierra mensaje
        this.invitacionDialogoRef.afterClosed().subscribe(respuesta => {

            if ( !respuesta ) {
                console.log("respuesta NO", respuesta)

            } else {
                console.log("respuesta OK", respuesta)


            }
        });  

    }    

}

const ELEMENT_DATA: PeriodicElement[] = [
    {
        customer: {
            img: 'images/users/user15.jpg',
            name: 'Marcia Baker'
        },
        email: 'marcia@example.com',
        phone: '+1 555-123-4567',
        status: {
            active: 'Active',
            // deactive: 'Deactive',
        },
        action: {
            view: 'visibility',
            edit: 'edit',
            delete: 'delete'
        }
    },
    {
        customer: {
            img: 'images/users/user7.jpg',
            name: 'Carolyn Barnes'
        },
        email: 'barnes@example.com',
        phone: '+1 555-987-6543',
        status: {
            active: 'Active',
            // deactive: 'Deactive',
        },
        action: {
            view: 'visibility',
            edit: 'edit',
            delete: 'delete'
        }
    }

];

export interface PeriodicElement {
    customer: any;
    email: string;
    phone: string;
    status: any;
    action: any;
}