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

interface Costos{
costoAuto: number
costoMoto : number
hora_fin: number
hora_inicio: number
paqueteDesde: number
paqueteHasta: number
intervalo:number
porcentajeGanancia: number
ticketMaximo: number
valorHacendario: number
saldoMaximo: number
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
    ToastModule
  ],
  providers:[MessageService],
  templateUrl: './citizen-payment.component.html',
  styleUrl: './citizen-payment.component.scss'
})
export class CitizenPaymentComponent implements OnInit{
  systemService = inject(SystemService)

  costoAuto: number = 0
  costoMoto : number = 0
  hora_fin: number = 0
  hora_inicio: number = 0
  paqueteDesde: number = 0
  paqueteHasta: number = 0
  porcentajeGanancia: number = 0
  ticketMaximo: number = 0
  valorHacendario: number = 0
  intervalo: number = 0
  saldoMaximo: number = 0

  costosForm: FormGroup
  
  constructor(
    private formBuilder: FormBuilder,
		private messageService: MessageService,
  ){}
  ngOnInit(){
    this.getCostos()
    this.createForm()
  }

  updateValues(){

    if(this.costoAuto > this.valorHacendario || this.costoMoto > this.valorHacendario){

      this.addWarning('error',`El costo de la hora debe ser 
      menor al valor máximo del código hacendario`,'Advertencia')

    }else{

    let saveValue;
    
    this.costosForm.controls['costoAuto'].setValue(this.costoAuto)
    this.costosForm.controls['costoMoto'].setValue(this.costoMoto)
    this.costosForm.controls['hora_fin'].setValue(this.hora_fin)
    this.costosForm.controls['hora_inicio'].setValue(this.hora_inicio)
    this.costosForm.controls['paqueteDesde'].setValue(this.paqueteDesde)
    this.costosForm.controls['paqueteHasta'].setValue(this.paqueteHasta)
    this.costosForm.controls['intervalo'].setValue(this.intervalo)
    this.costosForm.controls['porcentajeGanancia'].setValue(this.porcentajeGanancia)
    this.costosForm.controls['ticketMaximo'].setValue(this.ticketMaximo)
    this.costosForm.controls['valorHacendario'].setValue(this.valorHacendario)
    this.costosForm.controls['saldoMaximo'].setValue(this.saldoMaximo)

    saveValue = this.costosForm.value 

    this.systemService.updateCostos(saveValue).subscribe({
      next: (data) => {
        this.addWarning('success','Datos actualizados correctamente','Notificación')
        setTimeout(() => {
          this.getCostos();
        }, 1000);
      },error: (error)=> {
        this.addWarning('error','Error al actualizar los datos','Advertencia')
        throw new console.error(error);
      },
    })

  }
}

  createForm(): FormGroup{
		return this.costosForm = this.formBuilder.group({
			costoAuto: ['',],
			costoMoto: ['',],
			hora_fin: ['',],
			hora_inicio: ['',],
			paqueteDesde: ['', ],
			paqueteHasta: ['', ],
      intervalo: ['', ],
			porcentajeGanancia: ['',],
			ticketMaximo: ['', ],
			valorHacendario: ['',],
      saldoMaximo: ['',],
		});
	}

  getCostos(){
    this.systemService.getCostosSistema().subscribe({

      next: (data:Costos) => {
        
        this.costoAuto = data.costoAuto | 0
        this.costoMoto = data.costoMoto | 0
        this.hora_fin = data.hora_fin | 0
        this.hora_inicio = data.hora_inicio | 0
        this.paqueteDesde = data.paqueteDesde | 0
        this.paqueteHasta = data.paqueteHasta | 0
        this.porcentajeGanancia = data.porcentajeGanancia | 0
        this.intervalo = data.intervalo | 0
        this.ticketMaximo = data.ticketMaximo | 0
        this.valorHacendario = data.valorHacendario | 0
        this.saldoMaximo = data.saldoMaximo | 0

      },error(err) {
        
      },
     }
    )
  }

  addWarning(severity: string,message: string, resumen: string){
		this.messageService.add({ severity: severity, summary: resumen, 
		detail: message });
	}
}
