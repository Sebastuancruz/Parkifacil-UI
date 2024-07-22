import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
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
  fecha:    string;
  hora:     string;
  vendedor: Vendedor;
}

interface Vendedor {
  alias: string;
  direccion: string;
  email: string;
  id: number;
  nombre: string;
  rfc: string;
  telefono: string;
  tipo_persona: string;
}

@Component({
  selector: 'app-bitacora-vendedores',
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
  templateUrl: './bitacora-vendedores.component.html',
  styleUrl: './bitacora-vendedores.component.scss'
})
export class BitacoraVendedoresComponent implements OnInit{
  auditService = inject(AuditService);

  bitacora: any[] = [];

  editForm: FormGroup;  

  editMod: boolean = false;

  constructor(private formBuilder: FormBuilder){}
  ngOnInit(){
    this.getBitacora();
    this.createEditForm();
  }

  createEditForm(): FormGroup{
		return this.editForm = this.formBuilder.group({
			id: [,],
      nombre: ['',],
			email: ['', ],
      telefono: ['',],
		  direccion: ['',],
			rfc: ['',],
			alias: ['',],
			tipo_persona: ['',],
		});
	}

  getBitacora(){
    this.auditService.getBitacoraVendedores().subscribe((data: Bitacora[])=>{
      console.log(data);
      this.bitacora = data.sort((a, b) => b.id - a.id);
    })
  }

  showDialog(product:Bitacora){
    this.editMod = true;
    // this.editForm = this.createEditForm();
    this.editForm.patchValue(product.vendedor);
  }

}
