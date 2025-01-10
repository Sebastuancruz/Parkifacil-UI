import { Component, OnInit, inject } from '@angular/core';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { MessageService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { SystemService } from '../../service/system.service';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TooltipModule } from 'primeng/tooltip';

interface Parquimetro{
  id?: number,
  ubicacion:string,
  alias: string,
  calle1: string,
  calle2: string,
  referencia: string,
  status?: boolean;
}

@Component({
  selector: 'app-parking-meters-catalog',
  standalone: true,
  imports: [
    CommonModule,
    ToastModule,
    ToolbarModule,
    TableModule,
    InputTextModule, 
	  ButtonModule, 
	  DialogModule,
    FormsModule,
    ReactiveFormsModule,
    TooltipModule
  ],
  providers:[MessageService],
  templateUrl: './parking-meters-catalog.component.html',
  styleUrl: './parking-meters-catalog.component.scss'
})
export class ParkingMetersCatalogComponent implements OnInit {

  systemService = inject(SystemService);
  messageService = inject(MessageService);

  products: Parquimetro[] = [];
  selectedProduct: Parquimetro;

  selectedProductAlias: string;
  mode: string = 'register';
  dialogHeader: string = 'Registrar Parquimetro';

  idEdit: number | null;

  visibleModal: boolean = false;
  visibleModalDelete: boolean = false;


  parquimetroForm = new FormGroup({
    ubicacion: new FormControl('',[Validators.required]),
    alias: new FormControl('',[Validators.required]),
    calle1: new FormControl('',[Validators.required]),
    calle2: new FormControl('',[Validators.required]),
    referencia: new FormControl('',[Validators.required])
  });

  ngOnInit(): void { 
    this.getParquimetros();
  }

  getParquimetros(){
    this.systemService.getParquimetrosActivos().subscribe((data)=>{
      this.products = data;
    })
  }

  registerParkingMeter(){
    if(!this.parquimetroForm.valid){
      this.addWarning('warn','Favor de llenar todos los campos','Campos vacios');
      return;
    }

    this.systemService.registerParquimetro(this.parquimetroForm.value).subscribe({
      next: (data) => {
        this.addWarning('success','Parquimetro registrado con exito','Exito');
        this.getParquimetros();
        this.visibleModal = false;
        this.parquimetroForm.reset();
      },error: (error) => {
        this.addWarning('error','Error al intentar registrar el parquimetro','Error');
      }
    })
  }

  edit(product: Parquimetro){
    this.idEdit = product.id;
    this.parquimetroForm.patchValue(product);
    this.mode = 'edit';
    this.dialogHeader = 'Editar Parquimetro';
    this.visibleModal = true;
  }

  cancelEdit(){
    this.visibleModal = false;
    this.parquimetroForm.reset();
    this.mode = 'register';
    this.dialogHeader = 'Registrar Parquimetro';
    this.idEdit = null;
  }

  confirmEdit(){
    if(!this.parquimetroForm.valid){
      this.addWarning('warn','Favor de llenar todos los campos','Campos vacios');
      return;
    }

    const saveVale = {
      ...this.parquimetroForm.value,
      id: this.idEdit
    }

    this.systemService.editParquimetro(saveVale).subscribe({
      next: (data) => {
        this.addWarning('success','Parquimetro editado con exito','Exito');
        this.getParquimetros();
        this.visibleModal = false;
        this.parquimetroForm.reset();
        this.mode = 'register';
        this.dialogHeader = 'Registrar Parquimetro';
        this.idEdit = null;
      },error: (error) => {
        this.addWarning('error','Error al intentar editar el parquimetro','Error');
      }
    })
  }

  deleteModal(product: Parquimetro){
    this.selectedProductAlias = product.alias;
    this.selectedProduct = product;
    this.visibleModalDelete = true;
  }

  confirmDelete(){
    this.systemService.removeParquimetro(this.selectedProduct.id).subscribe({
      next: (data) => {
        this.addWarning('success','Parquimetro eliminado con exito','Exito');
        this.getParquimetros();
        this.visibleModalDelete = false;
      },error: (error) => {
        this.addWarning('error','Error al intentar eliminar el parquimetro','Error');
      }
    })
  }

  addWarning(severity: string,message: string, resumen: string){
		this.messageService.add({ severity: severity, summary: resumen, 
		detail: message });
	}

}
