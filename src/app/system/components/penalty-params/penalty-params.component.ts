import { Component, OnInit, inject } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormGroup, FormBuilder } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { FieldsetModule } from 'primeng/fieldset';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ToastModule } from 'primeng/toast';
import { SystemService } from '../../service/system.service';
import { CalendarModule } from 'primeng/calendar';

interface Parametros{
  fundamento: string;
  footerMulta: string;
  footerSegundaLinea: string;
  costoMulta: number;
  costoMaximoMulta : number;
  horarioFinMulta: any;
  horarioInicioMulta: any;
}

@Component({
  selector: 'app-penalty-params',
  standalone: true,
  imports: [
    FieldsetModule, 
    InputTextModule, 
    ButtonModule, 
    DividerModule,
    InputTextareaModule,
    ToastModule, 
    ReactiveFormsModule,
    FormsModule,
    InputNumberModule,
    CalendarModule
  ],
  providers:[MessageService],
  templateUrl: './penalty-params.component.html',
  styleUrl: './penalty-params.component.scss'
})
export class PenaltyParamsComponent implements OnInit{
  systemService = inject(SystemService)

  municipio: string = '';
  eslogan: string = '';
  letrero: string = '';
  fundamento: string = '';
  footerMulta: string = '';
  userName: string;
  footerSegundaLinea: string = '';

  costoMulta: number = 0;
  costoMaximoMulta: number = 0;

  parametrosForm: FormGroup;

  currentValues: Parametros;

  textoMaxlength: number = 35;

  fundamentoMaxlength: number = 2500;

  minInicio = new Date();
  maxInicio = new Date();
  minFinal = new Date();
  maxFinal = new Date();

  hora_fin: Date|undefined
  hora_inicio: Date|undefined

  constructor(
    private formBuilder: FormBuilder,
		private messageService: MessageService,
  ){}
  ngOnInit(){
    this.getParametrosMulta();
    this.createForm();
    this.getUserData();

    this.minInicio.setHours(7,0,0,0)
    this.maxInicio.setHours(11,0,0,0)
    
    this.minFinal.setHours(12,0,0,0)
    this.maxFinal.setHours(24,0,0,0)
  }

  updateValues(){

    if(this.costoMulta>this.costoMaximoMulta){
      this.addWarning('error',`El costo de la multa debe ser menor 
      al costo del código hacendario`,'Advertencia');
      return;
    }

    if(!this.hora_inicio || !this.hora_fin){
      this.addWarning('error','Debe seleccionar un horario de operación','Advertencia')
      return
    }

    let saveValue;

    let startHours = this.hora_inicio.getHours().toString().padStart(2, '0')
    let startMinutes = this.hora_inicio.getMinutes().toString().padStart(2, '0')
    let formatedStart = `${startHours}:${startMinutes}`

    let endHours = this.hora_fin.getHours().toString().padStart(2, '0')
    let endMinutes = this.hora_fin.getMinutes().toString().padStart(2, '0')
    let formatedEnd = `${endHours}:${endMinutes}`

    this.parametrosForm.controls['fundamento'].setValue(this.fundamento)
    this.parametrosForm.controls['footerMulta'].setValue(this.footerMulta)
    this.parametrosForm.controls['costoMulta'].setValue(this.costoMulta)
    this.parametrosForm.controls['costoMaximoMulta'].setValue(this.costoMaximoMulta)
    this.parametrosForm.controls['footerSegundaLinea'].setValue(this.footerSegundaLinea)
    this.parametrosForm.controls['horarioInicioMulta'].setValue(formatedStart)
    this.parametrosForm.controls['horarioFinMulta'].setValue(formatedEnd)

    saveValue = this.parametrosForm.value

    let modifiedFields = this.getModifiedFields(this.currentValues, saveValue);
    console.log("modifiedFields",modifiedFields)

    this.systemService.updateParametrosMulta(saveValue).subscribe({
      next: (data)=>{

        this.addWarning('success','Datos actualizados correctamente','Notificación')
        setTimeout(() => {
          this.getParametrosMulta();
        }, 1000);

        this.systemService.postModifiedFields(modifiedFields).subscribe(
          (data) => {
            console.log("modifiedFields",data)
          }
        )

      }, error: (error)=>{
        this.addWarning('error','Error al actualizar parametros','Advertencia')
      }
    })
  }

  createForm(): FormGroup{
		return this.parametrosForm = this.formBuilder.group({
			fundamento: ['',],
			footerMulta: ['',],
			costoMulta: [0, ],
      costoMaximoMulta:[0,],
      footerSegundaLinea: ['',],
      horarioInicioMulta: [0,],
      horarioFinMulta: [0,]
		});
	}

  getParametrosMulta(){
    this.systemService.getParametrosMulta().subscribe({
      next: (data : Parametros) =>{

        this.fundamento = data.fundamento
        this.footerMulta = data.footerMulta
        this.costoMulta = data.costoMulta
        this.costoMaximoMulta = data.costoMaximoMulta
        this.footerSegundaLinea = data.footerSegundaLinea

        let inicio = new Date();
        let fin = new Date();

        this.hora_inicio = inicio
        this.hora_fin = fin

        inicio.setHours(data.horarioInicioMulta[0],data.horarioInicioMulta[1],0,0)
        fin.setHours(data.horarioFinMulta[0],data.horarioFinMulta[1],0,0)

        this.currentValues = data;

        this.currentValues.horarioInicioMulta = inicio.getHours().toString().padStart(2, '0') + ':' + inicio.getMinutes().toString().padStart(2, '0')
        this.currentValues.horarioFinMulta = fin.getHours().toString().padStart(2, '0') + ':' + fin.getMinutes().toString().padStart(2, '0')

      }, error: (error) =>{
        this.addWarning('error','Error al obtener los parametros','Advertencia')
      }
    })
  }

  addWarning(severity: string,message: string, resumen: string){
		this.messageService.add({ severity: severity, summary: resumen, 
		detail: message });
	}

  getModifiedFields(currentValues: any, updateValues: any): any[] {
    const modifiedFields: any[] = [];

    for (const key in currentValues) {
        if (currentValues.hasOwnProperty(key) && updateValues.hasOwnProperty(key)) {
            if (currentValues[key] !== updateValues[key]) {
                modifiedFields.push({
                    campo: key,
                    valor_anterior: currentValues[key],
                    valor_actual: updateValues[key],
                    usuario: this.userName
                });
            }
        }
    }

    return modifiedFields;
}

getUserData(){
  let id = sessionStorage.getItem('id');
  this.systemService.getUsuario(Number(id)).subscribe({
    next: (data) => {
      this.userName = data.nombre
    }
  })
}
}
