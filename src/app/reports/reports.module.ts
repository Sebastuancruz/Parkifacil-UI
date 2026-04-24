import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportsRoutingModule } from './reports-routing.module';
import { ExecutiveModule } from './executive/executive.module';
import { OperationalReportModule } from './operational/operational-report.module';

/**
 * ReportsModule
 * 
 * Módulo raíz para toda la funcionalidad de reportes.
 * Importa y re-exporta los módulos de cada tipo de reporte.
 */
@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ReportsRoutingModule,
    ExecutiveModule,
    OperationalReportModule,
  ]
})
export class ReportsModule { }
