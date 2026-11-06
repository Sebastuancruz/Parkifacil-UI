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
import { CheckboxModule } from 'primeng/checkbox';
import { SessionFacade } from 'src/app/auth/service/session.facade';

interface Parametros{
  fundamento: string;
  footerMulta: string;
  footerSegundaLinea: string;
  costoMulta: number;
  costoMaximoMulta : number;
  horarioFinMulta: any;
  horarioInicioMulta: any;
  horarioFinMultaSabado: any;
  horarioInicioMultaSabado: any;
  /**
   * El horario dominical ya NO se administra desde esta pantalla.
   * Se movió a "Coordinador Municipal → Parámetros de ventas"
   * (citizen-payment), que expone un único control compartido entre
   * la venta de tickets y la aplicación de multas.
   *
   * Se conservan las propiedades del DTO para no romper el mapeo de
   * la respuesta del back, pero ya no se envían desde este form: el
   * endpoint los ignora cuando vienen en null.
   */
  horarioFinMultaDomingo?: any;
  horarioInicioMultaDomingo?: any;
  desde?: number;
  hasta?: number;
  intervalo?: number;
  autorizacion_subsidio?: boolean;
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
    CalendarModule,
    CheckboxModule
  ],
  providers:[MessageService],
  templateUrl: './penalty-params.component.html',
  styleUrl: './penalty-params.component.scss'
})
export class PenaltyParamsComponent implements OnInit{
  systemService = inject(SystemService);
  private readonly session = inject(SessionFacade);

  municipio: string = '';
  eslogan: string = '';
  letrero: string = '';
  fundamento: string = '';
  footerMulta: string = '';
  userName: string;
  footerSegundaLinea: string = '';

  costoMulta: number = 0;
  costoMaximoMulta: number = 0;

  desde: number = 0;
  hasta: number = 0;
  intervalo: number = 0;
  autorizacion_subsidio: boolean = false;

  parametrosForm: FormGroup;

  currentValues: Parametros;

  textoMaxlength: number = 35;

  fundamentoMaxlength: number = 3500;

  minInicio = new Date();
  maxInicio = new Date();
  minFinal = new Date();
  maxFinal = new Date();

  hora_fin: Date|undefined
  hora_inicio: Date|undefined

  hora_fin_sabado: Date|undefined
  hora_inicio_sabado: Date|undefined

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

    if(!this.hora_inicio_sabado || !this.hora_fin_sabado){
      this.addWarning('error','Debe seleccionar un horario de operación','Advertencia')
      return
    }

    // El horario dominical ya no se valida aquí: se administra desde
    // citizen-payment (Parámetros de ventas).

    let saveValue;

    let startHours = this.hora_inicio.getHours().toString().padStart(2, '0')
    let startMinutes = this.hora_inicio.getMinutes().toString().padStart(2, '0')
    let formatedStart = `${startHours}:${startMinutes}`

    let endHours = this.hora_fin.getHours().toString().padStart(2, '0')
    let endMinutes = this.hora_fin.getMinutes().toString().padStart(2, '0')
    let formatedEnd = `${endHours}:${endMinutes}`

    let startHoursSabado = this.hora_inicio_sabado.getHours().toString().padStart(2, '0')
    let startMinutesSabado = this.hora_inicio_sabado.getMinutes().toString().padStart(2, '0')
    let formatedStartSabado = `${startHoursSabado}:${startMinutesSabado}`

    let endHoursSabado = this.hora_fin_sabado.getHours().toString().padStart(2, '0')
    let endMinutesSabado = this.hora_fin_sabado.getMinutes().toString().padStart(2, '0')
    let formatedEndSabado = `${endHoursSabado}:${endMinutesSabado}`

    // El horario dominical NO se manda desde este form: se administra
    // desde citizen-payment. Lo dejamos explícitamente en null para que
    // quede claro en el payload que este endpoint no lo toca (el back
    // ignora el campo cuando llega null).

    this.parametrosForm.controls['fundamento'].setValue(this.fundamento)
    this.parametrosForm.controls['footerMulta'].setValue(this.footerMulta)
    this.parametrosForm.controls['costoMulta'].setValue(this.costoMulta)
    this.parametrosForm.controls['costoMaximoMulta'].setValue(this.costoMaximoMulta)
    this.parametrosForm.controls['footerSegundaLinea'].setValue(this.footerSegundaLinea)
    this.parametrosForm.controls['horarioInicioMulta'].setValue(formatedStart)
    this.parametrosForm.controls['horarioFinMulta'].setValue(formatedEnd)
    this.parametrosForm.controls['horarioInicioMultaSabado'].setValue(formatedStartSabado)
    this.parametrosForm.controls['horarioFinMultaSabado'].setValue(formatedEndSabado)
    this.parametrosForm.controls['horarioInicioMultaDomingo'].setValue(null)
    this.parametrosForm.controls['horarioFinMultaDomingo'].setValue(null)

    this.parametrosForm.controls['desde'].setValue(this.desde)
    this.parametrosForm.controls['hasta'].setValue(this.hasta)
    this.parametrosForm.controls['intervalo'].setValue(this.intervalo)
    this.parametrosForm.controls['autorizacion_subsidio'].setValue(this.autorizacion_subsidio)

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
      horarioFinMulta: [0,],
      horarioInicioMultaSabado: [0,],
      horarioFinMultaSabado: [0,],
      // El domingo se administra desde citizen-payment. El control se
      // queda en el form (siempre null) para que el payload sea
      // explícito y el back lo ignore.
      horarioInicioMultaDomingo: [null,],
      horarioFinMultaDomingo: [null,],
      desde: [0,],
      hasta: [0,],
      intervalo: [0,],
      autorizacion_subsidio: [false,],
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

        this.desde = data.desde ?? 0;
        this.hasta = data.hasta ?? 0;
        this.intervalo = data.intervalo ?? 0;
        this.autorizacion_subsidio = data.autorizacion_subsidio ?? false;

        let inicio = new Date();
        let fin = new Date();

        let inicioSabado = new Date();
        let finSabado = new Date();

        this.hora_inicio = inicio
        this.hora_fin = fin

        this.hora_inicio_sabado = inicioSabado
        this.hora_fin_sabado = finSabado

        // El horario dominical ya no se carga aquí. Lo administra
        // citizen-payment (Parámetros de ventas). Solo lo dejamos en
        // currentValues para que el diff de la bitácora lo compare
        // contra el null que este endpoint manda.

        inicio.setHours(data.horarioInicioMulta[0],data.horarioInicioMulta[1],0,0)
        fin.setHours(data.horarioFinMulta[0],data.horarioFinMulta[1],0,0)

        inicioSabado.setHours(data.horarioInicioMultaSabado[0],data.horarioInicioMultaSabado[1],0,0)
        finSabado.setHours(data.horarioFinMultaSabado[0],data.horarioFinMultaSabado[1],0,0)

        this.currentValues = data;

        this.currentValues.horarioInicioMulta = inicio.getHours().toString().padStart(2, '0') + ':' + inicio.getMinutes().toString().padStart(2, '0')
        this.currentValues.horarioFinMulta = fin.getHours().toString().padStart(2, '0') + ':' + fin.getMinutes().toString().padStart(2, '0')
        this.currentValues.horarioInicioMultaSabado = inicioSabado.getHours().toString().padStart(2, '0') + ':' + inicioSabado.getMinutes().toString().padStart(2, '0')
        this.currentValues.horarioFinMultaSabado = finSabado.getHours().toString().padStart(2, '0') + ':' + finSabado.getMinutes().toString().padStart(2, '0')
        // El domingo no se administra desde aquí, así que siempre queda
        // en null: nunca debe reportarse como campo modificado.
        this.currentValues.horarioInicioMultaDomingo = null;
        this.currentValues.horarioFinMultaDomingo = null;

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
  this.systemService.getUsuario(Number(this.session.id)).subscribe({
    next: (data) => {
      this.userName = data.nombre
    }
  })
}
}
