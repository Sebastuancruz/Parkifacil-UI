import { Component, OnInit, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DividerModule } from 'primeng/divider';
import { FieldsetModule } from 'primeng/fieldset';
import { InputTextModule } from 'primeng/inputtext';
import { SliderModule } from 'primeng/slider';
import { SystemService } from '../../service/system.service';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputMaskModule } from 'primeng/inputmask';
import { CheckboxModule } from 'primeng/checkbox';
import { SessionFacade } from 'src/app/auth/service/session.facade';

interface Costos{
costoAuto: number
costoMoto : number
hora_fin: string
hora_inicio: string
hora_fin_sabado: string
hora_inicio_sabado: string
hora_fin_domingo: string
hora_inicio_domingo: string
paqueteDesde: number
paqueteHasta: number
intervalo:number
porcentajeGanancia: number
ticketMaximo: number
ticketMaximoMoto: number
valorHacendario: number
saldoMaximo: number
utilidad_maxima: number
maximoSistema: number
adelantoSaldo: number
tiempoReintegro: number
/**
 * Bandera que habilita la reimpresión de tickets desde la app móvil.
 * Se controla desde este mismo form (Coordinador → Parametros de
 * ventas) y aunque vive en tb_parametros_ticket_multa, el back la
 * expone en este endpoint por cercanía del form.
 */
permitir_reimpresion?: boolean
}

@Component({
  selector: 'app-citizen-payment',
  standalone: true,
  imports: [
    FieldsetModule,
    InputTextModule,
    ButtonModule,
    DividerModule,
    CalendarModule,
    ReactiveFormsModule,
    FormsModule,
    ToastModule,
    InputNumberModule,
    InputMaskModule,
    CalendarModule,
    CheckboxModule
  ],
  providers:[MessageService],
  templateUrl: './citizen-payment.component.html',
  styleUrl: './citizen-payment.component.scss'
})
export class CitizenPaymentComponent implements OnInit{
  systemService = inject(SystemService);
  private readonly session = inject(SessionFacade);

  costoAuto: number = 0
  costoMoto : number = 0
  hora_fin: Date|undefined
  hora_inicio: Date|undefined
  hora_fin_sabado: Date|undefined
  hora_inicio_sabado: Date|undefined
  /**
   * Horario dominical UNIFICADO: aplica tanto a la venta de tickets
   * como a la aplicación de multas (el back escribe el mismo valor en
   * tb_costo_ciudadano y tb_parametros_ticket_multa).
   *
   * Es opcional a propósito: ambos en undefined/null significa "domingo
   * deshabilitado". Si solo se captura uno de los dos, el guardado avisa
   * y no procede.
   */
  hora_fin_domingo: Date|undefined
  hora_inicio_domingo: Date|undefined
  paqueteDesde: number = 0
  paqueteHasta: number = 0
  porcentajeGanancia: number = 0
  ticketMaximo: number = 0
  ticketMaximoMoto: number = 0
  valorHacendario: number = 0
  intervalo: number = 0
  saldoMaximo: number = 0
  maximoSistema: number = 0
  adelantoSaldo: number = 0
  tiempoReintegro: number = 0
  permitirReimpresion: boolean = false

  costosForm: FormGroup

  minInicio = new Date();
  maxInicio = new Date();
  minFinal = new Date();
  maxFinal = new Date();

  utilidad_maxima: number;

  userName: string;
  currentValues: Costos

  rol: string;
  
  constructor(
    private formBuilder: FormBuilder,
		private messageService: MessageService,
  ){}
  ngOnInit(){
    this.getCostos()
    this.createForm()
    this.getUserData()
    this.getRol();

    this.minInicio.setHours(7,0,0,0)
    this.maxInicio.setHours(11,0,0,0)
    
    this.minFinal.setHours(12,0,0,0)
    this.maxFinal.setHours(24,0,0,0)

  }

  getRol(){
    this.rol = this.session.rol;
  }

  createForm(): FormGroup {
		return this.costosForm = this.formBuilder.group({
      costoAuto: ['',],
      costoMoto: ['',],
      hora_fin: ['',],
      hora_inicio: ['',],
      hora_fin_sabado: ['',],
      hora_inicio_sabado: ['',],
      hora_fin_domingo: ['',],
      hora_inicio_domingo: ['',],
      paqueteDesde: ['', ],
      paqueteHasta: ['', ],
      intervalo: ['', ],
      porcentajeGanancia: ['',],
      ticketMaximo: ['', ],
      ticketMaximoMoto: ['', ],
      valorHacendario: ['',],
      saldoMaximo: ['',],
      maximoSistema: ['',],
      adelantoSaldo: ['',],
      tiempoReintegro: ['',],
      permitir_reimpresion: [false,],
    });;
	}


  updateValues(){

    if(this.costoAuto > this.valorHacendario || this.costoMoto > this.valorHacendario){

      this.addWarning('error',`El costo de la hora debe ser 
      menor al valor máximo del código hacendario`,'Advertencia')
      return
    }
    
    if(this.paqueteHasta > this.saldoMaximo){

      this.addWarning('error',`El paquete máximo no debe ser mayor 
      que el saldo máximo permitido `,'Advertencia')
      return
    }

    if(!this.hora_inicio || !this.hora_fin){

      this.addWarning('error','Debe seleccionar un horario de operación','Advertencia')
      return
    }

    if(!this.hora_inicio_sabado || !this.hora_fin_sabado){

      this.addWarning('error','Debe seleccionar un horario de operación','Advertencia')
      return
    }

    if( (this.hora_inicio_domingo && !this.hora_fin_domingo)
     || (!this.hora_inicio_domingo && this.hora_fin_domingo)){

      this.addWarning('error','Si va a operar los domingos, debe seleccionar la hora de inicio y la de fin. Déjelas vacías para deshabilitar el domingo','Advertencia')
      return
    }

    if(this.saldoMaximo > this.maximoSistema){
      this.addWarning('error',`Para aumentar el saldo máximo permitido contacte al proveedor`,'Advertencia')
      return
    }

    if(this.tiempoReintegro < 1 || this.tiempoReintegro > 30){
      this.addWarning('error',`El tiempo de reintegro debe estar entre 1 y 30 minutos`,'Advertencia')
      return
    }

    if(this.paqueteDesde > this.paqueteHasta){
      this.addWarning('error',`El paquete mínimo no puede ser mayor que el paquete máximo`,'Advertencia')
      return
    }
    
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

    // Domingo: si ambos campos están vacíos se envían como null para
    // deshabilitarlo. La validación de arriba ya garantiza que no
    // viene uno solo, así que aquí solo hay dos casos válidos.
    let formatedStartDomingo: string|null = null
    let formatedEndDomingo: string|null = null

    if(this.hora_inicio_domingo && this.hora_fin_domingo){

      let startHoursDomingo = this.hora_inicio_domingo.getHours().toString().padStart(2, '0')
      let startMinutesDomingo = this.hora_inicio_domingo.getMinutes().toString().padStart(2, '0')
      formatedStartDomingo = `${startHoursDomingo}:${startMinutesDomingo}`

      let endHoursDomingo = this.hora_fin_domingo.getHours().toString().padStart(2, '0')
      let endMinutesDomingo = this.hora_fin_domingo.getMinutes().toString().padStart(2, '0')
      formatedEndDomingo = `${endHoursDomingo}:${endMinutesDomingo}`
    }
 
    
    this.costosForm.controls['costoAuto'].setValue(this.costoAuto)
    this.costosForm.controls['costoMoto'].setValue(this.costoMoto)
    this.costosForm.controls['hora_fin'].setValue(formatedEnd)
    this.costosForm.controls['hora_inicio'].setValue(formatedStart)
    this.costosForm.controls['hora_fin_sabado'].setValue(formatedEndSabado)
    this.costosForm.controls['hora_inicio_sabado'].setValue(formatedStartSabado)
    this.costosForm.controls['hora_fin_domingo'].setValue(formatedEndDomingo)
    this.costosForm.controls['hora_inicio_domingo'].setValue(formatedStartDomingo)
    this.costosForm.controls['paqueteDesde'].setValue(this.paqueteDesde)
    this.costosForm.controls['paqueteHasta'].setValue(this.paqueteHasta)
    this.costosForm.controls['intervalo'].setValue(this.intervalo)
    this.costosForm.controls['porcentajeGanancia'].setValue(this.porcentajeGanancia)
    this.costosForm.controls['ticketMaximo'].setValue(this.ticketMaximo)
    this.costosForm.controls['ticketMaximoMoto'].setValue(this.ticketMaximoMoto)
    this.costosForm.controls['valorHacendario'].setValue(this.valorHacendario)
    this.costosForm.controls['saldoMaximo'].setValue(this.saldoMaximo)
    this.costosForm.controls['maximoSistema'].setValue(this.maximoSistema)
    this.costosForm.controls['adelantoSaldo'].setValue(this.adelantoSaldo)
    this.costosForm.controls['tiempoReintegro'].setValue(this.tiempoReintegro)
    this.costosForm.controls['permitir_reimpresion'].setValue(this.permitirReimpresion)

    saveValue = this.costosForm.value

    // console.log("update values",saveValue)

    let modifiedFields = this.getModifiedFields(this.currentValues, saveValue);
    //console.log("modifiedFields",modifiedFields)

    this.systemService.updateCostos(saveValue).subscribe({
      next: (data) => {
        this.addWarning('success','Datos actualizados correctamente','Notificación')
        setTimeout(() => {
          this.getCostos();
        }, 1000);

        this.systemService.postModifiedFields(modifiedFields).subscribe(
          (data) => {
            console.log("modifiedFields",data)
          }
        )

      },error: (error)=> {
        this.addWarning('error','Error al actualizar los datos','Advertencia')
        throw new console.error(error);
      },
    })

  
}

  getCostos(){
    this.systemService.getCostosSistema().subscribe({

      next: (data:Costos) => {

        // console.log(data)

        let inicio = new Date();
        let fin = new Date();

        let inicioSabado = new Date();
        let finSabado = new Date();

        inicio.setHours(Number(data.hora_inicio[0]), Number(data.hora_inicio[1]),0,0)
        fin.setHours(Number(data.hora_fin[0]), Number(data.hora_fin[1]),0,0)

        inicioSabado.setHours(Number(data.hora_inicio_sabado[0]), Number(data.hora_inicio_sabado[1]),0,0)
        finSabado.setHours(Number(data.hora_fin_sabado[0]), Number(data.hora_fin_sabado[1]),0,0)
        
        this.costoAuto = data.costoAuto | 0
        this.costoMoto = data.costoMoto | 0
        this.hora_fin = fin;
        this.hora_inicio = inicio;
        this.hora_fin_sabado = finSabado;
        this.hora_inicio_sabado = inicioSabado;

        // El domingo es opcional: null significa "deshabilitado", así
        // que dejamos los campos en undefined para que el p-calendar
        // los muestre vacíos. Solo armamos la fecha si el back manda
        // ambos valores.
        if(data.hora_inicio_domingo && data.hora_fin_domingo){

          let inicioDomingo = new Date();
          let finDomingo = new Date();

          inicioDomingo.setHours(Number(data.hora_inicio_domingo[0]), Number(data.hora_inicio_domingo[1]),0,0)
          finDomingo.setHours(Number(data.hora_fin_domingo[0]), Number(data.hora_fin_domingo[1]),0,0)

          this.hora_inicio_domingo = inicioDomingo;
          this.hora_fin_domingo = finDomingo;

        }else{

          this.hora_inicio_domingo = undefined;
          this.hora_fin_domingo = undefined;
        }
        this.paqueteDesde = data.paqueteDesde | 0
        this.paqueteHasta = data.paqueteHasta | 0
        this.porcentajeGanancia = data.porcentajeGanancia | 0
        this.intervalo = data.intervalo | 0
        this.ticketMaximo = data.ticketMaximo | 0
        this.ticketMaximoMoto = data.ticketMaximoMoto | 0
        this.valorHacendario = data.valorHacendario | 0
        this.saldoMaximo = data.saldoMaximo | 0
        this.utilidad_maxima = data.utilidad_maxima | 0
        this.maximoSistema = data.maximoSistema | 0
        this.currentValues = data
        this.currentValues.hora_inicio = inicio.getHours().toString().padStart(2, '0') + ':' + inicio.getMinutes().toString().padStart(2, '0')
        this.currentValues.hora_fin = fin.getHours().toString().padStart(2, '0') + ':' + fin.getMinutes().toString().padStart(2, '0')
        this.currentValues.hora_inicio_sabado = inicioSabado.getHours().toString().padStart(2, '0') + ':' + inicioSabado.getMinutes().toString().padStart(2, '0')
        this.currentValues.hora_fin_sabado = finSabado.getHours().toString().padStart(2, '0') + ':' + finSabado.getMinutes().toString().padStart(2, '0')
        // Mismo criterio para el domingo: si está deshabilitado, se
        // guarda como null para que la bitácora de cambios no reporte
        // una diferencia espuria al comparar contra el form.
        this.currentValues.hora_inicio_domingo = this.hora_inicio_domingo
          ? this.hora_inicio_domingo.getHours().toString().padStart(2, '0') + ':' + this.hora_inicio_domingo.getMinutes().toString().padStart(2, '0')
          : null
        this.currentValues.hora_fin_domingo = this.hora_fin_domingo
          ? this.hora_fin_domingo.getHours().toString().padStart(2, '0') + ':' + this.hora_fin_domingo.getMinutes().toString().padStart(2, '0')
          : null
        this.adelantoSaldo = data.adelantoSaldo | 0
        this.tiempoReintegro = data.tiempoReintegro | 0
        this.permitirReimpresion = data.permitir_reimpresion ?? false
        // console.log("currentValues",this.currentValues)
      

      },error: (error) =>{
        console.error(error)
      },
     }
    )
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
      // console.log(data)
      this.userName = data.nombre
    }
  })
}

  addWarning(severity: string,message: string, resumen: string){
		this.messageService.add({ severity: severity, summary: resumen, 
		detail: message });
	}
}
