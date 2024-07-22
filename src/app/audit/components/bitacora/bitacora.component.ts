import { Component, OnInit, inject } from '@angular/core';
import { AuditService } from '../../service/audit.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { MessageService } from 'primeng/api';
import { bi } from '@fullcalendar/core/internal-common';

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
  selector: 'app-bitacora',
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
  templateUrl: './bitacora.component.html',
  styleUrl: './bitacora.component.scss'
})
export class BitacoraComponent implements OnInit{
  auditService = inject(AuditService);
  
  bitacora: Bitacora[] = [];
  

  constructor(){}
  ngOnInit(){
    this.getBitacora();
  }

  getBitacora(){
    this.auditService.getBitacoraParametros().subscribe((data:Bitacora[])=>{
      console.log(data); 

      let bitacora = data.filter((item) => item.campo !== 'municipio' && item.campo !== 'eslogan' && item.campo !== 'letrero'
      && item.campo !== 'footerMulta' && item.campo !== 'fundamento' && item.campo !== 'costoMulta' && item.campo !== 'costoMaximoMulta');

      this.bitacora = bitacora.sort((a, b) => b.id - a.id);
    })
  }
}
