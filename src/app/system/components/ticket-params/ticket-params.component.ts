import { Component, OnInit, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DividerModule } from 'primeng/divider';
import { FieldsetModule } from 'primeng/fieldset';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { SystemService } from '../../service/system.service';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

interface Parametros{
  municipio: string;
  eslogan: string;
  letrero: string;
  fundamento: string;
  footerMulta: string;
  costoMulta: number;
}

@Component({
  selector: 'app-ticket-params',
  standalone: true,
  imports: [
    FieldsetModule, 
    InputTextModule, 
    ButtonModule, 
    DividerModule,
    InputTextareaModule,
    ToastModule, 
    ReactiveFormsModule,
    FormsModule
  ],
  providers:[MessageService],
  templateUrl: './ticket-params.component.html',
  styleUrl: './ticket-params.component.scss'
})
export class TicketParamsComponent implements OnInit{
  systemService = inject(SystemService)

  municipio: string = '';
  eslogan: string = '';
  letrero: string = '';
  fundamento: string = '';
  footerMulta: string = '';
  costoMulta: number = 0;

  parametrosForm: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
		private messageService: MessageService,
  ){}
  ngOnInit(){
    this.getParametrosTicketMulta();
    this.createForm();
  }

  updateValues(){
    let saveValue;
    
    this.parametrosForm.controls['municipio'].setValue(this.municipio)
    this.parametrosForm.controls['eslogan'].setValue(this.eslogan)
    this.parametrosForm.controls['letrero'].setValue(this.letrero)
    this.parametrosForm.controls['fundamento'].setValue(this.fundamento)
    this.parametrosForm.controls['footerMulta'].setValue(this.footerMulta)
    this.parametrosForm.controls['costoMulta'].setValue(this.costoMulta)

    saveValue = this.parametrosForm.value

    this.systemService.updateParametros(saveValue).subscribe({
      next: (data)=>{

        this.addWarning('success','Datos actualizados correctamente','Notificación')
        setTimeout(() => {
          this.getParametrosTicketMulta();
        }, 1000);

      }, error: (error)=>{
        this.addWarning('error','Error al actualizar parametros','Advertencia')
      }
    })


  }

  createForm(): FormGroup{
		return this.parametrosForm = this.formBuilder.group({
			municipio: ['',],
      eslogan: ['',],
			letrero: ['',],
			fundamento: ['',],
			footerMulta: ['',],
			costoMulta: [0, ],
		});
	}

  getParametrosTicketMulta(){
    this.systemService.getParametros().subscribe({
      next: (data : Parametros) =>{

        this.municipio = data.municipio
        this.eslogan = data.eslogan
        this.letrero = data.letrero
        this.fundamento = data.fundamento
        this.footerMulta = data.footerMulta
        this.costoMulta = data.costoMulta

      }, error: (error) =>{
        this.addWarning('error','Error al obtener los parametros','Advertencia')
      }
    })
  }

  addWarning(severity: string,message: string, resumen: string){
		this.messageService.add({ severity: severity, summary: resumen, 
		detail: message });
	}
}
