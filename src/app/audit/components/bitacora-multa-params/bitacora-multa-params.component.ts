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
  campo:    string;
  anterior: string;
  actual:   string;
  fecha:    string;
  hora:     string;
}

@Component({
  selector: 'app-bitacora-multa-params',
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
  templateUrl: './bitacora-multa-params.component.html',
  styleUrl: './bitacora-multa-params.component.scss'
})
export class BitacoraMultaParamsComponent implements OnInit{
  auditService = inject(AuditService);
  
  bitacora: Bitacora[] = [];

  fundamento: string;

  visible: boolean = false;

  constructor(){}
  ngOnInit(){
    this.getBitacora();
  }

  getBitacora(){
    this.auditService.getBitacoraParametros().subscribe((data:Bitacora[])=>{
      let bitacora = data.filter((item) => 
        item.campo == 'footerMulta' 
      || item.campo == 'costoMulta' 
      || item.campo == 'fundamento');
      this.bitacora = bitacora.sort((a, b) => b.id - a.id);
      console.log(this.bitacora); 
    })
  }

  edit(product: string){
    this.fundamento = product;
    this.visible = true;
  }
}
