import { Product } from './../../../demo/api/product';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { AuditService } from '../../service/audit.service';

interface Bitacora {
  id:       number;
  usuario:  string;
  movimiento: string;
  multa:any;
  fecha:    string;
  hora:     string;
}

@Component({
  selector: 'app-bitacora-multas',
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
  templateUrl: './bitacora-multas.component.html',
  styleUrl: './bitacora-multas.component.scss'
})
export class BitacoraMultasComponent implements OnInit{
  auditService = inject(AuditService);
  
  bitacora: Bitacora[] = [];
  
  visibleModal: boolean = false;

  vehiculo: string | undefined
  tipoMulta: string | undefined
  agente: string | undefined

  monto: number | undefined
  idMulta: number | undefined

  pagada: boolean | undefined

  folio: string | undefined

  constructor(){}
  ngOnInit(){
    this.getBitacora();
  }

  getBitacora(){
    this.auditService.getBitacoraMultas().subscribe((data:Bitacora[])=>{
      this.bitacora = data.sort((a, b) => b.id - a.id);
    })
  }


  showDialog(product: any): void{
    console.log(product);

    this.vehiculo = `${product?.multa.placa} ${product.multa.marca} ${product.multa.modelo}`;
    this.tipoMulta = product.multa.tipo;
    this.monto = product.multa.monto;
    this.agente = product.multa.agente.nombre;
    this.folio = product.multa.folio_municipio;

    this.visibleModal = true;
  }
}
