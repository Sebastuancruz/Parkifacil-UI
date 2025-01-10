import { map } from 'rxjs/operators';
import { SystemService } from './../../../system/service/system.service';
import { CommonModule } from '@angular/common';
import { Component, OnInit, importProvidersFrom, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { CalendarModule } from 'primeng/calendar';
import { TicketSaleService } from '../../service/ticket-sales.service';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

interface Parquimetro{
  id?: number,
  ubicacion:string,
  alias: string,
  status?: boolean;
}

interface Corte{
  id?: number,
  fecha_inicio: Date,
  fecha_fin: Date,
  fecha_corte: any,
  corte:number
  parquimetro: Parquimetro,
  status?: boolean
  total: number
}

@Component({
  selector: 'app-cash-register-closing',
  standalone: true,
  imports: [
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

  products: Corte[] = [];
  parkingMeters: Parquimetro[] = [];
  amounts: any[] = [];
  amountDetail: any[] = [];
  originalProducts: Corte[] = [];
  rangeDates = [];

  visibleRegisterModal: boolean = false;
  visibleAmountModal: boolean = false;
  visibleAmountDetail: boolean = false;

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
    fecha_fin: new FormControl(new Date(),[Validators.required]),
    parquimetro: new FormControl('',[Validators.required]),
  })

  amountForm = new FormGroup({
    fecha: new FormControl(new Date(),[Validators.required]),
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

  getParquimetros(){
    this.systemService.getParquimetrosActivos().subscribe({
      next: (data) => {
          this.parkingMeters = data;
        },
        error: (error) => {
        this.addWarning('error', 'Error al obtener los parquimetros', 'Error');
        }
    })
  }

  getCortes(month, year){
      this.salesService.getCortes(month,year).subscribe({
        next: (data) => {
          this.products = data.map((element:Corte) => {
            element.fecha_corte = this.formatDate(new Date(element.fecha_corte * 1000));
            return element;
          });
          this.totalAmount = 0;
          console.log(this.products)
          data.forEach((element:Corte)=>{
            this.totalAmount += element.total;
          })
        },
        error: (error) => {
          this.addWarning('error', 'Error al obtener los cortes', 'Error');
        }
      })
  }

  formatDate(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  amountsDetail(product:any){
    this.salesService.getImportesByCorte(product.id).subscribe({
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
    this.salesService.getImportesByCorte(id).subscribe({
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
        fecha_fin: this.formatToISO(formData.fecha_fin)
      }

      this.salesService.postCorte(formattedData).subscribe({
        next: (data) => {
          this.idCorte = data.id;
          this.noCorte = data.corte;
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

    this.salesService.postImporte(formattedData).subscribe({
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
    this.salesService.putDeleteImporte(product.id).subscribe({
      next: (data) => {
        this.addWarning('success', 'Importe eliminado con exito', 'Exito');
        this.getImportesByCorte(this.idCorte);
      },error: (error) => {
        this.addWarning('error', 'Error al eliminar el importe', 'Error');
      }
    })
  }

  deleteCorte(product:any){
  this.salesService.putDeleteCorte(product.id).subscribe({
      next: (data) => {
        this.addWarning('success', 'Corte eliminado con exito', 'Exito');
        this.getCortes(this.month, this.year);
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
            this.salesService.putCerrarCorte(this.idCorte).subscribe({
              next: (data) => {
                    this.addWarning('success', 'Corte cerrado con exito', 'Exito');
                    this.visibleAmountModal = false;
                    this.idCorte = null;
                    this.noCorte = null;
                    this.parkingMeterAlias = null;
                    this.amounts = [];
                    this.getCortes(this.month, this.year);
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

    filterProducts(avent:any): void {
      console.log('aqui')
      const [startDate, endDate] = this.rangeDates.map(this.parseDate);
  
      console.log(this.rangeDates)
  
      const filteredProducts = this.originalProducts.filter(product => {
        const productDate = this.parseDate(product.fecha_corte);
        return productDate >= startDate && productDate <= endDate;
      });
  
      this.products = filteredProducts; 
    }
  
    clearProducts(){
      this.getCortes(this.month, this.year);
    }
  
    todayProducts(){
  
      this.getCortes(this.month, this.year);
  
      setTimeout(
        () => {
          this.filtertoday();
        },
        1000
      );
  
    }
    changeMonth(event:any){
  
      console.log(event)
  
      let month = event.month;
      let year = event.year;
  
      this.getCortes(month, year);
    }
  
    filtertoday(){
      let today = this.rangeDates
      today[1] = this.rangeDates[0];
  
      const [startDate, endDate] = today.map(this.parseDate);
      
      const filteredProducts = this.originalProducts.filter(product => {
        const productDate = this.parseDate(product.fecha_corte);
        return productDate >= startDate && productDate <= endDate;
      });
  
      this.products = filteredProducts; 
    }
  
    parseDate(dateString: string): Date {
      const [day, month, year] = dateString.split('/').map(Number);
      console.log(new Date(year, month - 1, day))
      return new Date(year, month - 1, day);
    }	

}
