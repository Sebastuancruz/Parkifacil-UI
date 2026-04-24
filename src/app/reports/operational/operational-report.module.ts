import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

// Prime-NG Modules
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { ToastModule } from 'primeng/toast';
import { MessageModule } from 'primeng/message';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ChartModule } from 'primeng/chart';
import { DividerModule } from 'primeng/divider';
import { PaginatorModule } from 'primeng/paginator';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectButtonModule } from 'primeng/selectbutton';
import { RippleModule } from 'primeng/ripple';
import { TooltipModule } from 'primeng/tooltip';
import { BadgeModule } from 'primeng/badge';
import { ProgressBarModule } from 'primeng/progressbar';
import { SkeletonModule } from 'primeng/skeleton';
import { FileUploadModule } from 'primeng/fileupload';
import { DataViewModule } from 'primeng/dataview';
import { CheckboxModule } from 'primeng/checkbox';
import { InputSwitchModule } from 'primeng/inputswitch';
import { TabViewModule } from 'primeng/tabview';
import { MultiSelectModule } from 'primeng/multiselect';

// Components
import { OperationalReportComponent } from './operational-report.component';
import { FilterOperationalComponent } from './components/filter-operational/filter-operational.component';
import { CorteDetailComponent } from './components/corte-detail/corte-detail.component';
import { SummaryStatsComponent } from './components/summary-stats/summary-stats.component';
import { DiscrepanciesComponent } from './components/discrepancies/discrepancies.component';
import { TrendChartComponent } from './components/trend-chart/trend-chart.component';

@NgModule({
  declarations: [
    OperationalReportComponent,
    FilterOperationalComponent,
    CorteDetailComponent,
    SummaryStatsComponent,
    DiscrepanciesComponent,
    TrendChartComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    
    // PrimeNG
    CardModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    CalendarModule,
    ToastModule,
    MessageModule,
    TagModule,
    DialogModule,
    ConfirmDialogModule,
    ChartModule,
    DividerModule,
    PaginatorModule,
    InputNumberModule,
    SelectButtonModule,
    RippleModule,
    TooltipModule,
    BadgeModule,
    ProgressBarModule,
    SkeletonModule,
    FileUploadModule,
    DataViewModule,
    CheckboxModule,
    InputSwitchModule,
    TabViewModule,
    MultiSelectModule,
  ],
  exports: [
    OperationalReportComponent,
    FilterOperationalComponent,
    CorteDetailComponent,
    SummaryStatsComponent,
    DiscrepanciesComponent,
    TrendChartComponent,
  ]
})
export class OperationalReportModule { }
