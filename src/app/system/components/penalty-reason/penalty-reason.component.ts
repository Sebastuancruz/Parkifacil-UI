import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { SystemService } from '../../service/system.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-penalty-reason',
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
    ToastModule
  ],
  templateUrl: './penalty-reason.component.html',
  providers:[MessageService, DatePipe],
  styleUrl: './penalty-reason.component.scss'
})
export class PenaltyReasonComponent implements OnInit{

  systemService = inject(SystemService)

  products = []
  cols: any[] = [];
  selectedProducts: any[] = [];
  visibleModal: boolean = false;

  motivoForm: FormGroup;
  
  constructor(
    private datePipe:DatePipe,
    private formBuilder: FormBuilder,
    private messageService: MessageService,
  ){}
  ngOnInit(){
    this.getMotivosMulta()
    this.createForm();

    this.cols = [
			{ field: 'motivo', header: 'Motivo' },
			{ field: 'fecha', header: 'Fecha' },
	  ];
  }

  registrarMotivo(){
    if(this.motivoForm.valid){

      let saveValue = this.motivoForm.value

      this.systemService.postMotivoMulta(saveValue).subscribe({
        next:(data)=>{

          this.addWarning("success", "Motivo registrado correctamente", "Mensaje")

          setTimeout(()=>{ 
            this.getMotivosMulta();
          },1000)

          this.hideDialog()

        },error:(error)=>{
          console.log(error)

          this.addWarning("error",'Error al registrar el motivo de multa.', "Error")

        }
      });
    }else{
      this.addWarning("warn",'Falta ingresar motivo.', "Advertencia")
    }
  }


  addWarning(severity: string,message: string, resumen: string){
		this.messageService.add({ severity: severity, summary: resumen, 
		detail: message });
	}

  createForm(): FormGroup{
		return this.motivoForm = this.formBuilder.group({
			motivo: ['',Validators.required],
		});
	}

  getMotivosMulta(){
    this.systemService.getMotivosMulta().subscribe((data:any)=>{
      this.products = data.map((item: any) => {
        return {
          ...item,
          fecha: this.datePipe.transform(item.fecha, 'dd/MM/yyyy HH:mm')
        };
      });

      this.products.sort((a, b) => (a.id < b.id ? -1 : 1));
    })
  }


  showDialog(){
    this.visibleModal = true;
  }

  hideDialog(): void{
    this.visibleModal = false;
  }

}
