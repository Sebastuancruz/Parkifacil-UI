import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Pages
import { ExecutiveReportPageComponent } from './executive/pages/executive-report-page/executive-report-page.component';
import { OperationalReportComponent } from './operational/operational-report.component';

/**
 * Rutas del módulo de reportes
 * 
 * Estructura:
 * /reports
 *   /executive → Reporte ejecutivo
 *   /operational → Reporte operativo (Fase 3)
 */
const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'executive',
        component: ExecutiveReportPageComponent,
        data: { title: 'Reporte Ejecutivo de Parquímetros' }
      },
      {
        path: 'operational',
        component: OperationalReportComponent,
        data: { title: 'Reporte Operativo de Parquímetros' }
      },
      {
        path: '',
        redirectTo: 'executive',
        pathMatch: 'full'
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportsRoutingModule { }
