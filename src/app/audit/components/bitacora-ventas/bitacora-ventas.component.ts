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
  fecha:    string;
  hora:     string;
  movimiento: string;
  saldo: String;
  usuario_realizo: string;
  vendedor: string;
}

@Component({
  selector: 'app-bitacora-ventas',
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
  templateUrl: './bitacora-ventas.component.html',
  styleUrl: './bitacora-ventas.component.scss'
})
export class BitacoraVentasComponent implements OnInit{
  auditService = inject(AuditService);

  bitacora: Bitacora[] = [];

  ngOnInit() {
    this.getBitacora();
  }

  getBitacora(){
    this.auditService.getBitacoraVentasSaldo().subscribe((data:Bitacora[])=>{
      this.bitacora = data.sort((a, b) => b.id - a.id);
      console.log(this.bitacora); 
    })
  }

}
