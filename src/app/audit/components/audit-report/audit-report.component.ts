import { ProductService } from 'src/app/demo/service/product.service';
import { Component, NgModule, OnInit, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { AuditService } from '../../service/audit.service';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { CalendarModule } from 'primeng/calendar';
import { co } from '@fullcalendar/core/internal-common';

@Component({
  selector: 'app-audit-report',
  standalone: true,
  imports: [
    ToolbarModule, 
    TableModule, 
    ButtonModule, 
    InputTextModule, 
    DialogModule, 
    DropdownModule, 
    FormsModule, 
    ReactiveFormsModule,
    ToastModule,
    InputTextareaModule,
    CalendarModule
  ],
  providers:[MessageService],
  templateUrl: './audit-report.component.html',
  styleUrl: './audit-report.component.scss'
})
export class AuditReportComponent implements OnInit{
  auditService = inject(AuditService);

  products: any[] = [];
  selectedProducts: any;
  cols: any[] = [];
  incidencias: any[] = [];
  ticketsAuditoria: any[] = [];
  selectedObs:any;

  visibleModal: boolean = false;
  visibleTicket: boolean = false;
  rangeDates: Date[] | undefined;
  
  ngOnInit(){ 
    this.getAuditorias();

    this.cols = [
			{ field: 'folio', header: 'Folio' },
			{ field: 'nombre', header: 'Nombre' },
			{ field: 'fecha', header: 'Fecha' },
			{ field: 'auditor', header: 'Auditor'},
			{ field: 'accion', header: 'Accion'},
	  ];
  }

  getAuditorias(){
    this.auditService.getAuditoriasTotal().subscribe((data)=>{
      let auditorias = this.transformAuditorias(data);

      this.products = auditorias.sort((a, b) => b.id - a.id);

      console.log(this.products);

    })
  }

  getIncidenciasAuditoria(id:number){
    this.auditService.getIncidencias(id).subscribe((data)=>{
      this.incidencias = data.sort((a, b) => b.id - a.id);
      console.log(this.incidencias);
    })
  }

  async getTicketsByAuditoria(id:number){
   this.auditService.getTicketsByAuditoria(id).subscribe((data) => {
      this.ticketsAuditoria = data.sort((a, b) => b.id - a.id);
      console.log(this.ticketsAuditoria);
    })

    this.visibleTicket = true;
  }

  showIncidencias(product:any){
    this.getIncidenciasAuditoria(product.id);
    this.selectedObs = product.observacion;
    
    this.visibleModal = true;
  }

  transformAuditorias(auditorias: any[]): any[] {
    return auditorias.map(auditoria => {
      if (auditoria.inicio) {
        auditoria.inicio = `${this.formatTime(auditoria.inicio)}` 
      }

      if (auditoria.fin !== null) {
        auditoria.fin =  `${this.formatTime(auditoria.fin)}`;
      }

      return auditoria;
    });
  }
  
  formatTime(timeArray: number[]): string {
    const [hours = 0, minutes = 0, seconds = 0] = timeArray;
    return `${this.padNumber(hours)}:${this.padNumber(minutes)}:${this.padNumber(seconds)}`;
  }
  
  padNumber(num: number): string {
    return num < 10 ? '0' + num : num.toString();
  }

  onDateRangeSelect(event: any) {
    
    if (this.rangeDates && this.rangeDates.length === 2) {
      const [start, end] = this.rangeDates;

      let startDateStr = this.formatDate(start);
      let endDateStr;

      if(end){
        endDateStr = this.formatDate(end);
      }

      console.log(startDateStr, endDateStr);

      this.products.filter(product => {
        const productDate = product.fecha;
        return productDate >= startDateStr && productDate <= endDateStr;
      })
     
    } else {
      this.products
    }

  }


  formatDate(date: Date): string {
    const format = new Date(date);
    const day = String(format.getUTCDate()).padStart(2, '0');
    const month = String(format.getUTCMonth() + 1).padStart(2, '0'); // Los meses empiezan desde 0
    const year = format.getUTCFullYear();

    return `${day}/${month}/${year}`;
  }

}

