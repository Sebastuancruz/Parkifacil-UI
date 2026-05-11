import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { TicketSaleService } from '../../service/ticket-sales.service';
import { DatePipe } from '@angular/common';
import { MessageService } from 'primeng/api';
import { ToolbarModule } from 'primeng/toolbar';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';
import { SessionFacade } from '../../../auth/service/session.facade';


interface Amount {
  id: number;
  amount: string;
}

interface Agente{
	id_usuario_plataforma: number,
  idUsuarioPlataforma?: number,
	nombre: string,
	email: string,
  direccion: string,
	rol: string,
}

interface Costos{
  porcentajeGanancia: number
  costoAuto: number
  costoMoto: number
}

@Component({
  selector: 'app-ticket-sales',
  standalone: true,
  imports: [
    ToolbarModule, 
    InputTextModule, 
    ButtonModule, 
    DialogModule, 
    DropdownModule, 
    FormsModule,
    ReactiveFormsModule,
    ToastModule,
    DividerModule,
  ],
  templateUrl: './ticket-sales.component.html',
  styleUrl: './ticket-sales.component.scss',
  providers:[DatePipe, MessageService]
})
export class TicketSalesComponent implements OnInit{

  ticketService = inject(TicketSaleService);
  private readonly datePipe = inject(DatePipe);
  private readonly formBuilder = inject(FormBuilder);
  private readonly messageService = inject(MessageService);
  private readonly session = inject(SessionFacade);
  private readonly destroyRef = inject(DestroyRef);

  selectedProduct: Agente | undefined;
  date: string | null = null;

  selectedAmount: Amount | undefined;

  ventaTicketsForm: FormGroup

  products: Agente[] | undefined;

  amount = [];

  folio: string = "190109742612"

  porcentajeGanacia: number = 0;
  costoAuto: number = 0;
  costoMoto: number = 0;
  saldoAplicado: number;
  idMunicipal!: number;

  porcentajeEtiqueta: string;

  ngOnInit(){
    this.getAgentesTicket();
    this.getDate();
    this.createForm();
    this.getPaquetesSaldo();
    this.getCostos();
    this.getId();
  }

  getId(){
      this.idMunicipal = Number(this.session.id);
  }

  selectAmount(value: Amount){
    const cantidad = value.amount;
    const total = Number(cantidad);
    // this.getSaldoAplicado(cantidad,this.porcentajeGanacia)

    this.saldoAplicado = total;
  }

  getSaldoAplicado(cantidad: number, porcentajeUtilidad: number): number {
    if (typeof cantidad !== 'number' || typeof porcentajeUtilidad !== 'number') {
      throw new Error('Los parámetros deben ser números');
    }
    const ganancia = (cantidad * porcentajeUtilidad) / 100;
    const totalConGanancia = cantidad + ganancia;
  
    return totalConGanancia;
  }

  getCostos(){
    this.ticketService.getCostos().pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: Costos)=>{
        this.porcentajeGanacia = data.porcentajeGanancia
        this.porcentajeEtiqueta = `${data.porcentajeGanancia}%`
        this.costoAuto = data.costoAuto;
        this.costoMoto = data.costoMoto;
    })
  }

  createForm(): FormGroup{
		return this.ventaTicketsForm = this.formBuilder.group({
			paquete: ['',],
      agente: ['',],
      folio: ['',Validators.required],
      usuarioMunicipio: ['',],
		});
	}

  getPaquetesSaldo(){
    this.ticketService.getPaquetesSaldo().pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data)=>{
      if(!data)return;

      const listaTransformada = data.map((numero) => {
        return { amount: numero };
      });

      this.amount = listaTransformada;
    })
  }

  getAgentesTicket(){
    this.ticketService.getAgentesTicket().pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: Agente[])=>{
      this.products = data;
      this.products.sort((a, b) => (a.id_usuario_plataforma < b.id_usuario_plataforma ? -1 : 1));
    })
  }

  getDate(){
    const currentDate = new Date();
    const formattedDate = this.datePipe.transform(currentDate, 'dd-MM-yyyy');
    this.date = formattedDate;
  }

  registrarVenta(){
    if(this.ventaTicketsForm.valid && this.saldoAplicado && this.selectedProduct){

      this.ventaTicketsForm.controls['paquete'].setValue(this.saldoAplicado)
			this.ventaTicketsForm.controls['agente'].setValue(
        this.selectedProduct.idUsuarioPlataforma ?? this.selectedProduct.id_usuario_plataforma
      )
      this.ventaTicketsForm.controls['usuarioMunicipio'].setValue(this.idMunicipal)

			const saveValue = this.ventaTicketsForm.value;
      
      this.ticketService.postVentaPaquete(saveValue).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () =>{
          this.addWarning("success","Venta registrada correctamente","Notificación")

          const bitacora = {
            usuario: this.session.nombre,
            vendedor: this.selectedProduct.nombre,
            movimiento: 'VENTA DE SALDO',
            saldo: this.saldoAplicado,
          }
          
          this.ticketService.postBitacoraVentas(bitacora).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => {}
          })

          this.ventaTicketsForm.reset();
          this.selectedAmount = undefined;
          this.selectedProduct = undefined
          this.saldoAplicado = undefined; 
  
        }, error: (errorData) => {

          this.addWarning("error",errorData.error.message,"Error")
          
        },complete: () => {
          
        }
      })

    }else{
      this.addWarning("warn",'Falta ingresar información', "Advertencia")
    }
  }

  addWarning(severity: string,message: string, resumen: string){
		this.messageService.add({ severity: severity, summary: resumen, 
		detail: message });
	}

}
