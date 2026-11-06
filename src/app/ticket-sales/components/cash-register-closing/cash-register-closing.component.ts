import { SystemService } from './../../../system/service/system.service';
import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { DropdownModule } from 'primeng/dropdown';
import { MultiSelectModule } from 'primeng/multiselect';
import { InputNumberModule } from 'primeng/inputnumber';
import { CalendarModule } from 'primeng/calendar';
import { Corte, Importe, Parquimetro, TicketSaleService } from '../../service/ticket-sales.service';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import generatePDF from '../../../pdfReport/parking-meter-report';
import generateDetailedPDF from '../../../pdfReport/detailed-amounts-report';
import { catchError, forkJoin, map, of } from 'rxjs';
import { CsvService } from '../../service/csv.service';
import generateSummaryIncomePDF from '../../../pdfReport/parking-meter-income-report';

interface DetailCashCut{
  alias: string;
  fecha_corte: string;
  inicio: string | number | null;
  fin: string | number | null;
  importes: Importe[];
  total: number;
}

interface IncomeReport{
  fecha: string;
  totalCortes: number;
  totalTickets: number;
  totalImportes: number;
}

@Component({
  selector: 'app-cash-register-closing',
  standalone: true,
  imports: [
    MultiSelectModule,
    DropdownModule,
    ToastModule,
    ToolbarModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    CalendarModule,
    ConfirmDialogModule,
    ToastModule,
    CalendarModule
  ],
  providers:[MessageService, ConfirmationService],
  templateUrl: './cash-register-closing.component.html',
  styleUrl: './cash-register-closing.component.scss'
})
export class CashRegisterClosingComponent implements OnInit{

  systemService = inject(SystemService);
  messageService = inject(MessageService);
  salesService = inject(TicketSaleService);
  confirmationService = inject(ConfirmationService);
  csvService = inject(CsvService);
  private readonly destroyRef = inject(DestroyRef);

  products: Corte[] = [];
  parkingMeters: Parquimetro[] = [];
  amounts: any[] = [];
  amountDetail: any[] = [];
  originalProducts: Corte[] = [];
  rangeDates = [];
  selectedParkingMeters: Parquimetro[] = [];

  visibleRegisterModal: boolean = false;
  visibleAmountModal: boolean = false;
  visibleAmountDetail: boolean = false;
  visibleReportModal: boolean = false;

  idCorte: number;
  noCorte: number;
  totalAmount: number;
  month: number;
  year: number;

  parkingMeterAlias: string;
  cashCutDetailHeader: string;


  closingForm = new FormGroup({
    corte : new FormControl('',[Validators.required]),
    fecha_inicio: new FormControl(new Date(),[Validators.required]),
    fecha_fin: new FormControl(new Date()),
    parquimetro: new FormControl('',[Validators.required]),
  })

  amountForm = new FormGroup({
    fecha: new FormControl(new Date()),
    importe: new FormControl('',[Validators.required]),
    tickets: new FormControl('',[Validators.required]),
  })

  ngOnInit(): void {
      const { month, year } = this.getCurrentMonthAndYear();
	    this.month = month;
	    this.year = year;
      this.getParquimetros();
      this.getCortes(month, year);
  }

  generateCsv(){
    if(this.products.length == 0){
        this.addWarning('warn','No hay cortes para generar el reporte','Sin cortes');
        this.visibleReportModal = false;
        return;
      }

      let values = this.products.map((product)=>{
        return {
          "fecha corte": product.fecha_corte,
          "hora corte": product.hora_corte,
          "parquimetro": product.parquimetro.alias,
          "corte": product.corte,
          "total tickets": product.totalTickets,
          "total": product.total,
        }
      })

      let today = new Date();
    let day = today.getDate().toString().padStart(2, '0');
    let month = (today.getMonth() + 1).toString().padStart(2, '0');
    let year = today.getFullYear();
    let date = `${day}-${month}-${year}`;

      this.csvService.exportToCsv(values, `corte-${date}.csv`);
  }

  generateParkingMeterReport(){
    if(this.products.length == 0){
      this.addWarning('warn','No hay cortes para generar el reporte','Sin cortes');
      this.visibleReportModal = false;
      return;
    }

    const values = this.products.map((product)=>{
      return {
        fecha_corte: String(product.fecha_corte ?? ''),
        hora_corte: product.hora_corte,
        alias: product.parquimetro.alias,
        corte: Number(product.corte),
        total: product.total,
        totalTickets: product.totalTickets
      }
    })

    this.visibleReportModal = false;
    let today = new Date();
    let day = today.getDate().toString().padStart(2, '0');
    let month = (today.getMonth() + 1).toString().padStart(2, '0');
    let year = today.getFullYear();
    let date = `${day}-${month}-${year}`;

    const total = this.products.reduce((acc, value) => acc + value.total, 0);

    let dateRangeStr = "";
    if (this.rangeDates && this.rangeDates.length > 0 && this.rangeDates[0]) {
      const startDateStr = this.rangeDates[0] instanceof Date ? this.formatDate(this.rangeDates[0]) : this.rangeDates[0];
      let endDateStr = startDateStr;
      
      if (this.rangeDates[1]) {
        endDateStr = this.rangeDates[1] instanceof Date ? this.formatDate(this.rangeDates[1]) : this.rangeDates[1];
      }
      
      dateRangeStr = startDateStr === endDateStr ? `El ${startDateStr}` : `Del ${startDateStr} al ${endDateStr}`;
    }

    generatePDF(values, this.formatCurrency(total), this.products.length, date, dateRangeStr, `reporte-corte-parquimetros-${date}.pdf`);
    this.visibleReportModal = false;
  }

  generateIncomeReport(){
    if(this.products.length == 0){
      this.addWarning('warn','No hay cortes para generar el reporte','Sin cortes');
      this.visibleReportModal = false;
      return;
    }

    const grouped = this.products.reduce((acc, product) => {

      const fechaCorte = String(product.fecha_corte ?? '');
      if(!acc[fechaCorte]){
        acc[fechaCorte] = []
      }

      acc[fechaCorte].push(product);

      return acc;
    }, {} as Record<string, Corte[]>);

    console.log(grouped);

    const report: IncomeReport[] = Object.entries(grouped).map(([fecha, cortes]) => {
      const totalCortes = cortes.length;
      const totalTickets = cortes.reduce((sum, corte) => sum + corte.totalTickets, 0);
      const totalImportes = cortes.reduce((sum, corte) => sum + corte.total, 0);

      return {
        fecha,
        totalCortes,
        totalTickets,
        totalImportes
      };
    });

    let today = new Date();
    let day = today.getDate().toString().padStart(2, '0');
    let month = (today.getMonth() + 1).toString().padStart(2, '0');
    let year = today.getFullYear();
    let date = `${day}-${month}-${year}`;

    const total = this.products.reduce((acc, value) => acc + value.total, 0);

    let dateRangeStr = "";
    if (this.rangeDates && this.rangeDates.length > 0 && this.rangeDates[0]) {
      const startDateStr = this.rangeDates[0] instanceof Date ? this.formatDate(this.rangeDates[0]) : this.rangeDates[0];
      let endDateStr = startDateStr;
      
      if (this.rangeDates[1]) {
        endDateStr = this.rangeDates[1] instanceof Date ? this.formatDate(this.rangeDates[1]) : this.rangeDates[1];
      }
      
      dateRangeStr = startDateStr === endDateStr ? `El ${startDateStr}` : `Del ${startDateStr} al ${endDateStr}`;
    }

    generateSummaryIncomePDF(report, date, this.formatCurrency(total), dateRangeStr, `reporte-concentrado-ingresos-parquimetros-${date}.pdf`);

  }

  generateDetailedReport(): void {
    if (this.products.length === 0) {
      this.addWarning('warn', 'No hay cortes para generar el reporte', 'Sin cortes');
      this.visibleReportModal = false;
      return;
    }

    const observables = this.products.map((product) => {
      return this.salesService.getImportesByCorte(product.id).pipe(
        map((importes) => ({
          alias: product.parquimetro.alias,
          fecha_corte: `${product.fecha_corte} ${product.hora_corte}`,
          inicio: product.fecha_inicio,
          fin: product.fecha_fin,
          importes: importes,
          total: product.total,
        })),
        catchError((error) => {
          this.addWarning('error', `Error al obtener los importes para el corte ${product.id}`, 'Error');
          return of({
            alias: product.parquimetro.alias,
            fecha_corte: product.fecha_corte,
            inicio: product.fecha_inicio,
            fin: product.fecha_fin,
            importes: [],
            total: product.total,
          });
        })
      );
    });

    forkJoin(observables).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (values: DetailCashCut[]) => {


        let formatValues = values.map((value)=>{
          return {
            alias: value.alias,
            fecha_corte: value.fecha_corte,
            inicio: value.inicio,
            fin: value.fin,
            importes: value.importes.map((importe)=>{
              return {
                fecha: this.formatDate(this.parseApiDate(importe.fecha)),
                tickets: importe.tickets,
                importe: importe.importe
              }
            }),
            total: value.total
          }
        })


        const total = formatValues.reduce((acc, value) => acc + value.total, 0);

        let today = new Date();
        let day = today.getDate().toString().padStart(2, '0');
        let month = (today.getMonth() + 1).toString().padStart(2, '0');
        let year = today.getFullYear();
        let date = `${day}-${month}-${year}`;



        generateDetailedPDF(formatValues, this.formatCurrency(total), this.products.length, date);
      },
      error: (error) => {
        console.error('Error al generar el reporte detallado:', error);
      },
    });
  }

  formatCurrency(total: number): string {
    return total.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }

  getParquimetros(){
    this.systemService.getParquimetrosActivos().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data) => {
          this.parkingMeters = data;
        },
        error: (error) => {
        this.addWarning('error', 'Error al obtener los parquimetros', 'Error');
        }
    })
  }

  getCortes(month, year){
      this.salesService.getCortes(month,year).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (data) => {
            let mapProdcts: Corte[] = [];
            mapProdcts = data.map((element: Corte) => {
            // El backend envía fecha_corte/fecha_inicio/fecha_fin como string ISO 8601
            // (ej. "2026-02-28T22:00:00-06:00"). Antes se asumía Unix timestamp
            // (segundos), lo cual daba Invalid Date y mostraba "NaN/NaN/NaN" en la tabla.
            // parseApiDate maneja ambos formatos para no romper compatibilidad si
            // el back en algún momento envía número.
            const formatDate = this.parseApiDate(element.fecha_corte);
            element.fecha_corte = this.formatDate(formatDate);
            element.hora_corte = this.formatTime(formatDate);
            element.fecha_inicio = this.formatDate(this.parseApiDate(element.fecha_inicio));
            element.fecha_fin = this.formatDate(this.parseApiDate(element.fecha_fin));
            return element;
            });

          this.originalProducts = mapProdcts;
          this.applyFilters();
        },
        error: (error) => {
          this.addWarning('error', 'Error al obtener los cortes', 'Error');
        }
      })
  }

  /**
   * Parsea un valor de fecha que puede venir del backend como:
   *  - string ISO 8601 (ej. "2026-02-28T22:00:00-06:00")
   *  - número Unix en segundos (compatibilidad con respuestas viejas)
   *  - null
   * Devuelve siempre un Date válido (o Invalid Date si llega null).
   */
  private parseApiDate(value: string | number | null | undefined): Date {
    if (value === null || value === undefined) {
      return new Date(NaN);
    }
    if (typeof value === 'number') {
      // Asumimos segundos (multiplicamos por 1000) para mantener compatibilidad.
      return new Date(value * 1000);
    }
    // String ISO 8601 o cualquier formato que Date() acepte.
    return new Date(value);
  }

  formatDate(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  formatTime(date: Date): string {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  formatDateTime(date: Date): string {
    return `${this.formatDate(date)} ${this.formatTime(date)}`;
  }

  amountsDetail(product:any){
    this.salesService.getImportesByCorte(product.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data) => {
        this.amountDetail = data;
        this.cashCutDetailHeader = "Importes del corte " + product.corte;
        this.visibleAmountDetail = true;

      },error: (error) => {
        this.addWarning('error', 'Error al obtener los importes', 'Error');
      }
    })
  }

  getImportesByCorte(id:number){
    this.salesService.getImportesByCorte(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data) => {
        this.amounts = data;
      },error: (error) => {
        this.addWarning('error', 'Error al obtener los importes', 'Error');
      }
    })
  }

  addWarning(severity: string,message: string, resumen: string){
		this.messageService.add({ severity: severity, summary: resumen,
		detail: message });
	}

  registerCashClosing(){

      if(!this.closingForm.valid){
        this.addWarning('warn','Favor de llenar todos los campos','Campos vacios');
        return;
      }

      const formData = this.closingForm.value;
      const formattedData = {
        ...formData,
        fecha_inicio: this.formatToISO(formData.fecha_inicio),
        fecha_fin: this.formatToISO(formData.fecha_inicio)
      }

      this.salesService.postCorte(formattedData).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (data) => {
          this.idCorte = data.id;
          this.noCorte = Number(data.corte);
          this.parkingMeterAlias = data.parquimetro.alias;
          this.addWarning('success', 'Corte registrado con exito', 'Exito');
          this.closingForm.reset();
          this.visibleRegisterModal = false;
          this.visibleAmountModal = true;
        },error: (error) => {
            this.addWarning('error', 'Error al registrar el corte', 'Error');
        }
      })
  }

  registerAmount(){

    if(this.amountForm.invalid){
      this.addWarning('warn','Favor de llenar todos los campos','Campos vacios');
      return;
    }

    const formData = this.amountForm.value;
    const formattedData = {
      ...formData,
      fecha: this.formatToISO(formData.fecha),
      corte: this.idCorte
    }

    this.salesService.postImporte(formattedData).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data) => {
        this.addWarning('success', 'Importe registrado con exito', 'Exito');
        this.amountForm.reset();
        this.getImportesByCorte(this.idCorte);
      },error: (error) => {
        this.addWarning('error', 'Error al registrar el importe', 'Error');
      }
    })
  }

  deleteImporteByCorte(product:any){
    this.salesService.putDeleteImporte(product.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data) => {
        this.addWarning('success', 'Importe eliminado con exito', 'Exito');
        this.getImportesByCorte(this.idCorte);
      },error: (error) => {
        this.addWarning('error', 'Error al eliminar el importe', 'Error');
      }
    })
  }

  deleteCorte(product:any){
    this.salesService.putDeleteCorte(product.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data) => {
        this.addWarning('success', 'Corte eliminado con exito', 'Exito');
        let monthToFetch = this.month;
        let yearToFetch = this.year;
        
        // If there is a filtered range, fetch according to the first date in the range 
        // to preserve the user's view instead of resetting to current month
        if (this.rangeDates && this.rangeDates.length > 0 && this.rangeDates[0]) {
            const startDate = this.parseDate(this.rangeDates[0]);
            monthToFetch = startDate.getMonth() + 1;
            yearToFetch = startDate.getFullYear();
        }

        this.getCortes(monthToFetch, yearToFetch);
      },error: (error) => {
        this.addWarning('error', 'Error al eliminar el corte', 'Error');
      }
    })
  }

  confirm2(event: Event) {
    this.confirmationService.confirm({
        target: event.target as EventTarget,
        message: 'Una vez cerrado el corte no podrás agregar nuevos importes, ¿Deseas confirmar el cierre?',
        header: 'Cierre de corte',
        icon: 'pi pi-info-circle',
        acceptButtonStyleClass:"p-button-danger p-button-text",
        rejectButtonStyleClass:"p-button-text p-button-text",
        acceptIcon:"none",
        rejectIcon:"none",
        acceptLabel:"Cerrar corte",
        rejectLabel:"Cancelar",

        accept: () => {
            this.salesService.putCerrarCorte(this.idCorte).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
              next: (data) => {
                    this.addWarning('success', 'Corte cerrado con exito', 'Exito');
                    this.visibleAmountModal = false;
                    this.idCorte = null;
                    this.noCorte = null;
                    this.parkingMeterAlias = null;
                    this.amounts = [];

                    let monthToFetch = this.month;
                    let yearToFetch = this.year;
                    
                    if (this.rangeDates && this.rangeDates.length > 0 && this.rangeDates[0]) {
                        const startDate = this.parseDate(this.rangeDates[0]);
                        monthToFetch = startDate.getMonth() + 1;
                        yearToFetch = startDate.getFullYear();
                    }

                    this.getCortes(monthToFetch, yearToFetch);
                },error: (error) => {
                    this.addWarning('error', 'Error al cerrar el corte', 'Error');
                }
            })
        },
        reject: () => {}
    });
}

  private formatToISO(date: Date | string): string {
      if (!date) {
        return null;
      }

      if (typeof date === 'string') {
        date = new Date(date);
      }

      return date.toISOString();
    }

    getCurrentMonthAndYear(): { month: number, year: number } {
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();
      return { month, year };
    }

    applyFilters(): void {
      let filtered = [...this.originalProducts];

      if (this.rangeDates && this.rangeDates.length > 0 && this.rangeDates[0]) {
        let endDateToUse = this.rangeDates[1] || this.rangeDates[0];
        const startDate = this.parseDate(this.rangeDates[0]);
        const endDate = this.parseDate(endDateToUse);

        filtered = filtered.filter(product => {
          const productDate = this.parseDate(product.fecha_corte);
          return productDate >= startDate && productDate <= endDate;
        });
      }

      if (this.selectedParkingMeters && this.selectedParkingMeters.length > 0) {
        const selectedIds = this.selectedParkingMeters.map(p => p.id);
        filtered = filtered.filter(product => selectedIds.includes(product.parquimetro.id));
      }

      this.products = filtered;
      this.totalAmount = this.products.reduce((acc, value) => acc + value.total, 0);
    }

    onParkingMeterChange(event: any): void {
      this.applyFilters();
    }

    filterProducts(avent:any): void {
      this.applyFilters();
    }

    clearProducts(){
      this.rangeDates = [];
      this.applyFilters();
    }

    async todayProducts(){
      const today = new Date();
      // To ensure PrimeNG calendar binds correctly to a range selection, 
      // we must provide an array of Date objects when updating the model programmatically.
      const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      
      this.rangeDates = [todayMidnight, todayMidnight] as any;
      console.log(this.rangeDates)
      
      // Ensure we have the current month and year data loaded
      this.month = today.getMonth() + 1;
      this.year = today.getFullYear();
      this.getCortes(this.month, this.year);

      // We need a small timeout to let getCortes populate originalProducts before applying the filter 
      // over the newly fetched data
      setTimeout(() => {
        // When rangeDates contains Date objects, applyFilters needs to format them
        // to our internal string format before continuing, or parseDate will fail.
        
        // We'll map them back to strings so applyFilters() operates correctly 
        // with parseDate which expects "dd/mm/yyyy" strings
        const day = today.getDate().toString().padStart(2, '0');
        const month = (today.getMonth() + 1).toString().padStart(2, '0');
        const year = today.getFullYear();
        const todayStr = `${day}/${month}/${year}`;
        
        // Temporarily mutate rangeDates to string for applyFilters
        const originalRangeDates = [...this.rangeDates];
        this.rangeDates = [todayStr, todayStr] as any;
        
        this.applyFilters();
        
        // Restore rangeDates to Date objects so the UI (Calendar) displays it correctly
        this.rangeDates = originalRangeDates;
      }, 500);
    }

    changeMonth(event:any){

      console.log(event)

      // PrimeNG 17 ya emite `month` en formato 1-based (el componente hace
      // `this.currentMonth + 1` internamente antes de emitir el evento).
      // Si sumamos 1 otra vez, seleccionamos Febrero cuando queríamos Enero.
      const month = Number(event.month);
      const year = Number(event.year);

      this.month = month;
      this.year = year;

      this.getCortes(month, year);
    }

    parseDate(dateString: string | number | null): Date {
      if (!dateString) {
        return new Date(NaN);
      }
      if (typeof dateString === 'number') {
        return new Date(dateString * 1000);
      }
      const [day, month, year] = dateString.split('/').map(Number);
      return new Date(year, month - 1, day);
    }

    focusNext(event: KeyboardEvent, nextTabIndex: number): void {
      event.preventDefault(); 
      const nextElement = document.querySelector(`[tabindex="${nextTabIndex}"]`) as HTMLElement;
      if (nextElement) {
        nextElement.focus(); 
      }
    }

}
