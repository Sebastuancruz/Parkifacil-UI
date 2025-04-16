import { filter } from 'rxjs';
import { PaymentService } from './../../service/penalty-payment.service';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { ColumnFilter, TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { AuditService } from 'src/app/audit/service/audit.service';
import { TooltipModule } from 'primeng/tooltip';
import { CalendarModule } from 'primeng/calendar';
import { GalleriaModule } from 'primeng/galleria';
import { CheckboxModule } from 'primeng/checkbox';
import generatePDF from '../../../pdfReport/penalty-report';
import { an } from '@fullcalendar/core/internal-common';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
  selector: 'app-penalty-payment',
  standalone: true,
  imports: [ToolbarModule, TableModule, ButtonModule, InputTextModule, DialogModule, DropdownModule, FormsModule, ToastModule,
      TooltipModule, CalendarModule, ReactiveFormsModule, GalleriaModule,CheckboxModule, ConfirmDialogModule
  ],
  providers:[MessageService, ConfirmationService],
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
  documento:string | undefined
  ubication: string | undefined

  monto: number | undefined
  idMulta: number | undefined

  pagada: boolean | undefined

  folio: string | undefined

  rangeDates = []; 

  originalProducts = []

  imageModal:boolean = false;
  imagenesMulta:any[] | undefined;

  agentes: any[] = [];
  selectedAgente:any;
  pendig: boolean = false;
  payed:boolean = false;

  visibleReportModal: boolean = false;

  showPayed:boolean | null;

  printProducts: any[] = [];
  unfilteredProducts: any[] = [];

  subsidizeModal: boolean = false;

  rol: string


  responsiveOptions: any[] = [
    {
        breakpoint: '1024px',
        numVisible: 5
    },
    {
        breakpoint: '768px',
        numVisible: 3
    },
    {
        breakpoint: '560px',
        numVisible: 1
    }
];

  constructor(private messageService: MessageService,
    private confirmationService: ConfirmationService,
  ){}
  
  ngOnInit(){

    this.rol = sessionStorage.getItem('rol');

    const now = new Date();
		const month = now.getMonth() + 1; // getMonth() returns month index starting from 0
		const year = now.getFullYear();
    this.getAgentes();

    this.getMultas(month, year);
    this.cols = [
			{ field: 'nombre', header: 'Nombre' },
			{ field: 'Correo', header: 'Correo' },
			{ field: 'rol', header: 'Rol' },
	];

  }

  // filterPayed(){
  //   if(this.showPayed){
  //     this.products = this.originalProducts.filter((product) => product.pagada === true);
  //   }

  //   if (!this.showPayed) {
  //     this.products = this.originalProducts.filter((product) => product.pagada === false);
  //   }
  // }

  onTableFilter(event:any){
    this.showPayed = event.filters.pagada.value;
    console.log(this.showPayed)
  }

  closeReportModal(){
    this.visibleReportModal = false
    this.selectedAgente = undefined;
  }

  generateReport(): void {

    console.log("product to report:",this.products)

    console.log("selected agente:",this.selectedAgente)

    if(this.showPayed == true){
      this.printProducts = this.products.filter((product) => product.pagada === true);
    }else if(this.showPayed == false){
      this.printProducts = this.products.filter((product) => product.pagada === false);
    }else if(this.showPayed == null){
      this.printProducts = this.products;
    }

    if(this.selectedAgente){
      this.printProducts = this.printProducts.filter((product) => product.agente.id === this.selectedAgente.idUsuarioPlataforma);
    }

    console.log("products to report processed:",this.printProducts)

    let today = new Date();
    let date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
    let total = this.printProducts.reduce((acc, product) => acc + product.monto, 0);
    let formattedTotal = this.formatCurrency(total);

    this.printProducts.sort((a, b) => (a.id > b.id ? -1 : 1));


    generatePDF(this.printProducts, formattedTotal, this.printProducts.length ,date);

    this.closeReportModal()
  }

  formatCurrency(total: number): string {
    return total.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
  }
  

  getAgentes(){
    this.paymentService.getAgentesMulta().subscribe((data)=>{
      this.agentes = data;  
    })
  }

  async getCurrentMonthAndYear(): Promise<{ month: number; year: number; }> {
		const now = new Date();
		const month = now.getMonth() + 1; // getMonth() returns month index starting from 0
		const year = now.getFullYear();
	
		return { month, year };
	}

  closeImgDialog(){
    this.imageModal = false; 
    this.imagenesMulta = undefined;
  }

  getImagenesMulta(id:number){
    this.paymentService.getImagenesMulta(id).subscribe({
      next: (data) =>{
        console.log(data)
        if(data.length !== 0){
          this.imagenesMulta = data
          this.imageModal = true;
        }else{
          this.addWarning("error", "No se registraron fotografías para esta multa","Advertencia")
        }
        // this.imagenesMulta = data;
      }, error: (errorData) =>{ 
        this.addWarning("error", "Error al obtener fotografias","Error")
    }
  })
  }

  showDialog(product: any): void{
    console.log(product);

    this.vehiculo = `${product?.placa} ${product.marca} ${product.modelo}`;
    this.tipoMulta = product.tipo;

    this.ubication = product.ubicacion ?? "No disponible";
    this.documento = product.documento;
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
    this.documento = undefined
    this.agente = undefined
    this.idMulta = undefined
    this.pagada = undefined
    this.folio = undefined
    this.ubication = undefined
  }

  async getMultas(month:number,year:number){
    this.paymentService.getMultasTotal(month,year).subscribe((data)=>{
      
      
      if(this.rol == "AGENTE_CORTES"){
        this.products = data.filter((product) => product.pagada === true);
        this.products.sort((a, b) => (a.id > b.id ? -1 : 1));
        this.originalProducts = data.filter((product) => product.pagada === true);;
      }else{
        this.products = data
        this.products.sort((a, b) => (a.id > b.id ? -1 : 1));
        this.originalProducts = data;
      }

      


    })
  }

  pagarMulta(){
    let folioPago = this.folio;

    if(!folioPago){
      this.addWarning("error", "Favor de ingresar un folio de pago","Error")
      return;
    }

    this.paymentService.pagarMulta(this.idMulta, folioPago).subscribe({
      next: async (data) =>{

        let bitacora = {
          usuario:  sessionStorage.getItem('nombre'),
          movimiento: "ACTUALIZACIÓN",
          multa: this.idMulta
        }

        this.paymentService.postBitacoraMulta(bitacora).subscribe((data)=>{console.log(data)})

        this.addWarning("success", "Multa pagada corrrectamente","Pago")
        const { month, year } = await this.getCurrentMonthAndYear();
        this.getMultas(month, year);
        this.hideDialog();
        this.folio = undefined;
      }, error: (errorData) =>{ 
        console.log(errorData)
        this.addWarning("error", errorData.error.message,"Error")
      }
    })
  }

  condonarMulta(){

    this.paymentService.condonarMulta(this.idMulta).subscribe({
      next: async (data) =>{

        let bitacora = {
          usuario:  sessionStorage.getItem('nombre'),
          movimiento: "ACTUALIZACIÓN",
          multa: this.idMulta
        }

        this.paymentService.postBitacoraMulta(bitacora).subscribe((data)=>{console.log(data)})

        this.addWarning("success", "Multa subsidiada corrrectamente","Multa")
        const { month, year } = await this.getCurrentMonthAndYear();
        this.getMultas(month, year);
        this.hideDialog();
        this.folio = undefined;
      }, error: (errorData) =>{ 
        console.log(errorData)
        this.addWarning("error", errorData.error.message,"Error")
      }
    })
  }

  confirm() {
    this.confirmationService.confirm({
        header: 'Confirmar',
        message: 'Please confirm to proceed moving forward.',
        acceptIcon: 'pi pi-check mr-2',
        rejectIcon: 'pi pi-times mr-2',
        rejectButtonStyleClass: 'p-button-sm',
        acceptButtonStyleClass: 'p-button-outlined p-button-sm',
        acceptLabel: 'Confirmar',
        rejectLabel: 'Cancelar',
        accept: () => {
            this.condonarMulta();
        },
        reject: () => {
            this.messageService.add({ severity: 'error', summary: 'Cancelada', detail: 'La operación fue cancelada', life: 3000 });
        }
    });
}

  addWarning(severity: string,message: string, resumen: string){
		this.messageService.add({ severity: severity, summary: resumen, 
		detail: message });
	}

  filterProducts(avent:any): void {

		const [startDate, endDate] = this.rangeDates.map(this.parseDate);

		console.log(startDate)
		console.log(endDate)

		let filteredProducts = this.originalProducts.filter(product => {
			const productDate = this.parseDate(product.fechaCandado);
			return productDate >= startDate && productDate <= endDate;
		});

    // if(this.showPayed){
    //   filteredProducts = filteredProducts.filter((product) => product.pagada === true);
    // }

		this.products = filteredProducts; 
	}

	clearProducts(){
		this.products = this.originalProducts;
    this.showPayed = false;
	}

	async todayProducts(){
    const { month, year } = await this.getCurrentMonthAndYear();
    await this.getMultas(month, year);

    setTimeout(
			() => {
			this.filterToday()
			},
			500 );


	}

  async filterToday(){
		let today = this.rangeDates
		today[1] = this.rangeDates[0];

		const [startDate, endDate] = today.map(this.parseDate);
		
		const filteredProducts = this.originalProducts.filter(product => {
			const productDate = this.parseDate(product.fechaCandado);
			return productDate >= startDate && productDate <= endDate;
		});

		this.products = filteredProducts; 
  }

  changeMonth(event:any){

		console.log(event)

		let month = event.month;
		let year = event.year;

		this.getMultas(month, year);
	}
  
	parseDate(dateString: string): Date {
		const [day, month, year] = dateString.split('/').map(Number);
		return new Date(year, month - 1, day);
	}

}
