import { Product } from 'src/app/demo/api/product';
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
    InputTextareaModule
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
  selectedObs:any;

  visibleModal: boolean = false;
  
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
      this.products = data.sort((a, b) => b.id - a.id);
    })
  }

  getIncidenciasAuditoria(id:number){
    this.auditService.getIncidencias(id).subscribe((data)=>{
      this.incidencias = data.sort((a, b) => b.id - a.id);
      console.log(this.incidencias);
    })
  }

  showIncidencias(product:any){
    this.getIncidenciasAuditoria(product.id);
    this.selectedObs = product.observacion;
    
    this.visibleModal = true;
  }
}
