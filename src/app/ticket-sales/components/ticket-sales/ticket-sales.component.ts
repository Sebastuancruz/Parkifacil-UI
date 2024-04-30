import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { TicketSaleService } from '../../service/ticket-sales.service';
import { DatePipe } from '@angular/common';
import { MessageService } from 'primeng/api';
import { ToolbarModule } from 'primeng/toolbar';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';


interface Amount {
  id: number;
  amount: string;
}

interface Agente{
	id_usuario_plataforma: number,
	nombre: string,
	email: string,
  direccion: string,
	rol: string,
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

  selectedProduct: any | undefined;

  products: Agente[] | undefined;

  date: any;

  folio: string = "190109742612"

  selectedAmount: Amount | undefined;

  ventaTicketsForm: FormGroup

  amount = [
    {id:1, amount:50},
    {id:2, amount:100},
    {id:3, amount:150},
    {id:4, amount:200},
    {id:5, amount:250},
    {id:6, amount:300},
];

constructor(private datePipe: DatePipe, private formBuilder: FormBuilder,
  private messageService: MessageService) {}

  ngOnInit(): void {
    this.getAgentesTicket();
    this.getDate();
    this.createForm();
  }

  createForm(): FormGroup{
		return this.ventaTicketsForm = this.formBuilder.group({
			paquete: ['',],
      agente: ['',],
      folio: ['',Validators.required],
      costo_municipio: ['',Validators.required],
			costo_ciudadano: ['',],
		});
	}

  getAgentesTicket(){
    this.ticketService.getAgentesTicket().subscribe((data: Agente[])=>{
      this.products = data;
      this.products.sort((a, b) => (a.id_usuario_plataforma < b.id_usuario_plataforma ? -1 : 1));

      console.log(this.products)
    })
  }

  getDate(){
    const currentDate = new Date();
    const formattedDate = this.datePipe.transform(currentDate, 'dd-MM-yyyy');
    this.date = formattedDate;
  }

  registrarVenta(){
    if(this.ventaTicketsForm.valid && this.selectedAmount && this.selectedProduct){

      this.ventaTicketsForm.controls['paquete'].setValue(this.selectedAmount.amount)
      this.ventaTicketsForm.controls['agente'].setValue(this.selectedProduct.id_usuario_plataforma)
      this.ventaTicketsForm.controls['costo_ciudadano'].setValue(8)

			let saveValue = this.ventaTicketsForm.value;
      JSON.stringify(saveValue)
      
      this.ticketService.postVentaPaquete(saveValue).subscribe({
        next: (data) =>{
          this.addWarning("success","Venta registrada correctamente","Notificación")
          
          this.ventaTicketsForm.reset();
          this.selectedAmount = undefined;
          this.selectedProduct = undefined
  
        }, error: (errorData) => {

          this.addWarning("error","Error al registrar venta","Error")
          console.log(errorData)
          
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
