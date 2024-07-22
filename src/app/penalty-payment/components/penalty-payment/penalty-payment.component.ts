import { Product } from 'src/app/demo/api/product';
import { PaymentService } from './../../service/penalty-payment.service';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { AuditService } from 'src/app/audit/service/audit.service';

@Component({
  selector: 'app-penalty-payment',
  standalone: true,
  imports: [ToolbarModule, TableModule, ButtonModule, InputTextModule, DialogModule, DropdownModule, FormsModule, ToastModule],
  providers:[MessageService],
  templateUrl: './penalty-payment.component.html',
  styleUrl: './penalty-payment.component.scss',
})
export class PenaltyPaymentComponent implements OnInit{

  paymentService = inject(PaymentService);

  visibleModal: boolean = false;

  cols: any[] = [];
	selectedProducts: any[] = [];
  products = [
	]

  roles = [
    {id:1, rol:"Administrador"},
    {id:2, rol:"Ventas"},
    {id:3, rol:"Sistema"}
  ]

  selectedRol: any;

  multas = [
    {id:1, tipo:"Candado"},
    {id:2, tipo:"Fuga"}
  ]

  selectedMulta = {id:1, tipo:"Candado"};

  vehiculo: string | undefined
  tipoMulta: string | undefined
  agente: string | undefined

  monto: number | undefined
  idMulta: number | undefined

  pagada: boolean | undefined

  folio: string | undefined

  constructor(private messageService: MessageService,){}
  
  ngOnInit(): void {
    this.getMultas();
    
    this.cols = [
			{ field: 'nombre', header: 'Nombre' },
			{ field: 'Correo', header: 'Correo' },
			{ field: 'rol', header: 'Rol' },
	];

  }

  showDialog(product: any): void{
    console.log(product);

    this.vehiculo = `${product?.placa} ${product.marca} ${product.modelo}`;
    this.tipoMulta = product.tipo;
    this.monto = product.monto;
    this.agente = product.agente.nombre;
    this.idMulta = product.id
    this.visibleModal = true;
    this.pagada = product.pagada;
    this.folio = product.folio_municipio;
  }

  hideDialog(): void{
    this.visibleModal = false;
    this.vehiculo = undefined
    this.tipoMulta = undefined
    this.monto = undefined
    this.agente = undefined
    this.idMulta = undefined
    this.pagada = undefined
    this.folio = undefined
  }

  getMultas(){
    this.paymentService.getMultasTotal().subscribe((data)=>{
      this.products = data;
      this.products.sort((a, b) => (a.id > b.id ? -1 : 1));
    })
  }

  pagarMulta(){
    let folioPago = this.folio;

    if(!folioPago){
      this.addWarning("error", "Favor de ingresar un folio de pago","Error")
      return;
    }

    this.paymentService.pagarMulta(this.idMulta, folioPago).subscribe({
      next: (data) =>{

        let bitacora = {
          usuario:  sessionStorage.getItem('nombre'),
          movimiento: "ACTUALIZACIÓN",
          multa: this.idMulta
        }

        this.paymentService.postBitacoraMulta(bitacora).subscribe((data)=>{console.log(data)})

        this.addWarning("success", "Multa pagada corrrectamente","Pago")
        this.getMultas();
        this.hideDialog();
        this.folio = undefined;
      }, error: (errorData) =>{ 
        this.addWarning("error", "Error al pagar multa","Error")
      }
    })
  }

  addWarning(severity: string,message: string, resumen: string){
		this.messageService.add({ severity: severity, summary: resumen, 
		detail: message });
	}

}
