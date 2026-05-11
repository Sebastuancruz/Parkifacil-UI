import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

// PrimeNG Components
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageModule } from 'primeng/message';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ProgressBarModule } from 'primeng/progressbar';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { RippleModule } from 'primeng/ripple';

// Components
import { ExecutiveFiltersComponent } from './components/executive-filters/executive-filters.component';
import { KpiCardsComponent } from './components/kpi-cards/kpi-cards.component';
import { DailyBreakdownTableComponent } from './components/daily-breakdown-table/daily-breakdown-table.component';
import { TopMetersComponent } from './components/top-meters/top-meters.component';

// Pages
import { ExecutiveReportPageComponent } from './pages/executive-report-page/executive-report-page.component';

// Core Services (sin necesidad de importar, ya están providedIn: 'root')

@NgModule({
  declarations: [
    ExecutiveFiltersComponent,
    KpiCardsComponent,
    DailyBreakdownTableComponent,
    TopMetersComponent,
    ExecutiveReportPageComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule,
    // PrimeNG
    CardModule,
    TableModule,
    ButtonModule,
    CheckboxModule,
    MessageModule,
    ProgressSpinnerModule,
    ProgressBarModule,
    TagModule,
    InputTextModule,
    RippleModule,
  ],
  exports: [
    ExecutiveReportPageComponent,
  ]
})
export class ExecutiveModule { }
