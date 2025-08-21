import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { FactBaseComponent } from './bases/fact-base/fact-base.component';


const routes: Routes = [
  {
    path     : '**',
    component: FactBaseComponent,
    
  },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FacturaRoutingModule { }
