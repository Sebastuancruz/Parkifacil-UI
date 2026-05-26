import { PaymentService } from './../../service/penalty-payment.service';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { CalendarModule } from 'primeng/calendar';
import { GalleriaModule } from 'primeng/galleria';
import { CheckboxModule } from 'primeng/checkbox';
import generatePDF from '../../../pdfReport/penalty-report';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CsvService } from 'src/app/ticket-sales/service/csv.service';
import { NodeWithI18n } from '@angular/compiler';
import { firstValueFrom } from 'rxjs';
import { DatePipe } from '@angular/common';
import { dA } from '@fullcalendar/core/internal-common';
import { SessionFacade } from 'src/app/auth/service/session.facade';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { reportResource } from '../../../pdfReport/reportResource';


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
  csvService = inject(CsvService);
  private readonly session = inject(SessionFacade);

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
  motivo: string | undefined

  folioMulta: string | undefined

  monto: number | undefined
  idMulta: number | undefined

  pagada: boolean | undefined

  folio: string | undefined

  rangeDates = []; 

  originalProducts = []

  originalMonto: number | undefined;
  descuentosOptions: any[] = [];
  selectedDescuento: any;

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

  paymentDate: Date;

  rol: string

  zoomLevel: number = 1;

  paymentReportModal: boolean = false;
  reportDate: Date | undefined;

  showConfirmationDialog: boolean = false;

  reportPaymentDates: Date[] = [];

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
  ){
    this.paymentDate = new Date();
  }
  
  currentSelectedMonth: number;
  currentSelectedYear: number;

  ngOnInit(){

    this.rol = this.session.rol;

    const now = new Date();
		const month = now.getMonth() + 1;
		const year = now.getFullYear();
    this.currentSelectedMonth = month;
    this.currentSelectedYear = year;

    this.getAgentes();

    this.getMultas(month, year);
    this.cols = [
			{ field: 'nombre', header: 'Nombre' },
			{ field: 'Correo', header: 'Correo' },
			{ field: 'rol', header: 'Rol' },
	];

    this.getParametrosDescuentoSubsidio();

  }
  
  increaseZoom() {
    if (this.zoomLevel < 3) {
      this.zoomLevel += 0.5;
    }
  }
  
  decreaseZoom() {
    if (this.zoomLevel > 1) {
      this.zoomLevel -= 0.5;
    }
  }
  
  resetZoom() {
    this.zoomLevel = 1;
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

  closePaymentReportModal(){
    this.paymentReportModal = false
    this.reportDate = undefined;
  }

  async generatePaymentReport(){

    if(!this.reportPaymentDates[0] || !this.reportPaymentDates[1]){
      this.addWarning("error", "Favor de ingresar un rango de fechas","Error")
      return;
    }

    const data = await this.getPayedFines();
    let today = new Date();

  let total = data.reduce((acc, product) => acc + product.monto, 0);
  let formattedTotal = this.formatCurrency(total);
  let date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;

  data.map(product => {
    let fecha = product.fechaCandado
    fecha = fecha.split('/').join('-');

    product.fechaCandado = fecha;
    return product
  })
  
  if (data.length === 0) {
    this.closePaymentReportModal();
    this.addWarning("error", "No se encontraron multas pagadas en esta fecha","Error")
    return;
  }

 

  generatePDF(data, formattedTotal, data.length ,date, true, `multas-pagadas-${date}.pdf`);
  this.closePaymentReportModal();
  }

  async getPayedFines(){
    const datePipe = new DatePipe('en-US');
    const startDate = datePipe.transform(this.reportPaymentDates[0], 'dd/MM/yyyy');
    const endDate = datePipe.transform(this.reportPaymentDates[1], 'dd/MM/yyyy');

    return await firstValueFrom(
    this.paymentService.getMultasPagadasPorRango(startDate, endDate)
  );
  }

  generateReport(): void {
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

    let today = new Date();
    let date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;

    this.printProducts.sort((a, b) => (b.id > a.id ? -1 : 1));

    let fixPrintProducts = this.printProducts.map((product)=>{
      if(product.status === 'PENDIENTE'){
        product.monto = 0;
      }
      return product;
    })

    let total = fixPrintProducts.reduce((acc, product) => acc + product.monto, 0);
    let formattedTotal = this.formatCurrency(total);

    generatePDF(fixPrintProducts, formattedTotal, this.printProducts.length ,date, false, `multas-${date}.pdf`);

    this.visibleReportModal = false
    this.selectedAgente = undefined;
  }

  generateCSV(): void {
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

    let today = new Date();
    let date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;

    this.printProducts.sort((a, b) => (b.id > a.id ? -1 : 1));

    let fixPrintProducts = this.printProducts.map((product)=>{
      if(product.status === 'PENDIENTE'){
        product.monto = 0;
      }
      return product;
    })

    let values = fixPrintProducts.map((product) => {
      return {
        "fecha": product.fechaCandado,
        "hora": product.horaCandado,
        "folio multa": product.folio_multa,
        "vehiculo": `${product.marca} ${product.color}`,
        "tipo multa": product.multa,
        "estatus": product.status,
        "agente": product.agente.nombre,
        "monto": product.monto,
      }
    })

    this.csvService.exportToCsv(values, `multas-${date}.csv`);

    this.visibleReportModal = false
    this.selectedAgente = undefined;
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
    this.originalMonto = product.monto;
    this.selectedDescuento = this.descuentosOptions.length ? this.descuentosOptions[0] : null;

    this.agente = product.agente.nombre;
    this.idMulta = product.id
    this.visibleModal = true;
    this.pagada = product.pagada;
    this.folio = product.folio_municipio;
    this.motivo = product.motivo;
    this.folioMulta = product.folio_multa;
    // this.paymentDate = product.fechaPago ? new Date(product.fechaPago) : new Date();
    if(product.fechaPago){
      this.paymentDate = new Date(product.fechaPago);
    }
  }

  onDescuentoChange(event: any) {
    const descuentoValue = event.value ? event.value.value : 0;
    if (this.originalMonto !== undefined) {
      this.monto = this.originalMonto - descuentoValue;
      if (this.monto < 0) {
        this.monto = 0;
      }
    }
  }

  hideDialog(): void{
    this.visibleModal = false;
    this.vehiculo = undefined
    this.tipoMulta = undefined
    this.monto = undefined
    this.originalMonto = undefined
    this.selectedDescuento = null
    this.documento = undefined
    this.agente = undefined
    this.idMulta = undefined
    this.pagada = undefined
    this.folio = undefined
    this.ubication = undefined
    this.paymentDate = undefined;
    this.motivo = undefined;
    this.folioMulta = undefined;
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
    let fechaPago = this.paymentDate;

    if(!folioPago){
      this.addWarning("error", "Favor de ingresar un folio de pago","Error")
      return;
    }

    if(!fechaPago){
      this.addWarning("error", "Favor de ingresar una fecha de pago","Error")
      return;
    }

    this.showConfirmationDialog = false; 

    const descuentoAplicado = this.selectedDescuento ? this.selectedDescuento.value : 0;

    this.paymentService.pagarMulta(this.idMulta, folioPago, fechaPago, descuentoAplicado).subscribe({
      next: async (data) =>{

        let bitacora = {
          usuario:  this.session.nombre,
          movimiento: "ACTUALIZACIÓN",
          multa: this.idMulta
        }

        this.paymentService.postBitacoraMulta(bitacora).subscribe((data)=>{console.log(data)})

        this.addWarning("success", "Multa pagada corrrectamente","Pago")
        const { month, year } = await this.getCurrentMonthAndYear();
        this.getMultas(month, year);
        this.hideDialog();
        this.folio = undefined;
        this.paymentDate = undefined;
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
          usuario:  this.session.nombre,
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
    this.currentSelectedMonth = month;
    this.currentSelectedYear = year;

		this.getMultas(month, year);
	}
  
	async generateAgentFinesExcel() {
		if (!this.originalProducts || this.originalProducts.length === 0) {
			this.addWarning("error", "No hay multas para el mes seleccionado", "Error");
			return;
		}

		const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
		const monthName = monthNames[this.currentSelectedMonth - 1] || "Mes";
		const daysInMonth = new Date(this.currentSelectedYear, this.currentSelectedMonth, 0).getDate();
		
		let repData = new Map();
		for(let ag of this.agentes) {
			repData.set(ag.nombre, new Array(daysInMonth).fill(0));
		}
		
		for(let p of this.originalProducts) {
			let agNombre = p.agente.nombre;
			let parts = p.fechaCandado?.split('/');
			if(parts && parts.length === 3) {
				let day = parseInt(parts[0], 10);
				let month = parseInt(parts[1], 10);
				if (month === this.currentSelectedMonth) {
					if(!repData.has(agNombre)) {
						repData.set(agNombre, new Array(daysInMonth).fill(0));
					}
					repData.get(agNombre)[day - 1] += 1;
				}
			}
		}

		const workbook = new ExcelJS.Workbook();
		const sheet = workbook.addWorksheet('Reporte de Productividad');

		const imageId = workbook.addImage({
			base64: reportResource.header,
			extension: 'png',
		});
		
		sheet.addImage(imageId, {
			tl: { col: Math.floor(daysInMonth / 2) - 3, row: 0 },
			ext: { width: 500, height: 100 }
		});

		sheet.mergeCells(`A5:${String.fromCharCode(65 + daysInMonth + 1)}5`);
		const titleCell = sheet.getCell('A5');
		titleCell.value = 'Reporte de multas por agente';
		titleCell.font = { size: 14, bold: true };
		titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

		sheet.mergeCells(`B7:${String.fromCharCode(65 + daysInMonth)}7`);
		const monthCell = sheet.getCell('B7');
		monthCell.value = monthName;
		monthCell.fill = {
			type: 'pattern',
			pattern: 'solid',
			fgColor: { argb: 'FFF9B0B0' }
		};
		monthCell.font = { bold: true };
		monthCell.alignment = { horizontal: 'center', vertical: 'middle' };
		
		const daysOfWeek = ['Dom', 'Lun', 'Mart', 'Mier', 'Juev', 'Vier', 'Sab'];
		const row8 = sheet.getRow(8);
		const row9 = sheet.getRow(9);
		
		for (let i = 1; i <= daysInMonth; i++) {
			let date = new Date(this.currentSelectedYear, this.currentSelectedMonth - 1, i);
			let dayOfWeek = date.getDay();
			
			let cellRow8 = row8.getCell(i + 1);
			cellRow8.value = daysOfWeek[dayOfWeek];
			cellRow8.alignment = { horizontal: 'center', vertical: 'middle' };
			cellRow8.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' }};
			
			let cellRow9 = row9.getCell(i + 1);
			cellRow9.value = i;
			cellRow9.alignment = { horizontal: 'center', vertical: 'middle' };
			cellRow9.fill = {
				type: 'pattern',
				pattern: 'solid',
				fgColor: { argb: 'FFC2E0C6' }
			};
			cellRow9.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' }};
		}
		
		const totalHeaderCell = row9.getCell(daysInMonth + 2);
		totalHeaderCell.value = 'Total multas mensual';
		totalHeaderCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9B0B0' } };
		totalHeaderCell.font = { bold: true };
		totalHeaderCell.alignment = { horizontal: 'center', vertical: 'middle' };
		totalHeaderCell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' }};

		const agentsToPrint = Array.from(repData.keys());
		let yIdx = 10;
		
		for(let agentName of agentsToPrint) {
			let row = sheet.getRow(yIdx);
			let agentCell = row.getCell(1);
			agentCell.value = agentName;
			agentCell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' }};
			
			let dailyCounts = repData.get(agentName);
			let totalAgente = 0;
			
			for (let i = 1; i <= daysInMonth; i++) {
				let date = new Date(this.currentSelectedYear, this.currentSelectedMonth - 1, i);
				let dayOfWeek = date.getDay();
				
				let count = dailyCounts[i - 1];
				totalAgente += count;
				
				let dataCell = row.getCell(i + 1);
				dataCell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' }};
				dataCell.alignment = { horizontal: 'center', vertical: 'middle' };

				if (count === 0 && (dayOfWeek === 0 || dayOfWeek === 6)) {
					dataCell.value = 'NL';
					dataCell.font = { color: { argb: 'FFFF0000' } };
				} else {
					dataCell.value = count;
					if (count === 0) {
						dataCell.font = { color: { argb: 'FFFF0000' } };
					}
				}
			}
			
			let totCell = row.getCell(daysInMonth + 2);
			totCell.value = totalAgente;
			totCell.alignment = { horizontal: 'center', vertical: 'middle' };
			totCell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' }};
			totCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9B0B0' } };
			
			yIdx++;
		}
		
		yIdx++; 
		
		let lastRow = sheet.getRow(yIdx);
		let labelTotal = lastRow.getCell(1);
		labelTotal.value = 'Total de multas al dia';
		labelTotal.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9B0B0' } };
		labelTotal.alignment = { horizontal: 'left', vertical: 'middle' };
		labelTotal.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' }};
		
		for (let i = 1; i <= daysInMonth; i++) {
			let cell = lastRow.getCell(i + 1);
			let sumCol = 0;
			for (let j = 0; j < agentsToPrint.length; j++) {
				sumCol += repData.get(agentsToPrint[j])[i - 1];
			}
			cell.value = sumCol;
			cell.alignment = { horizontal: 'center', vertical: 'middle' };
			cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' }};
		}
		
		sheet.columns.forEach((column, index) => {
			if (index === 0) {
				column.width = 30;
			} else {
				column.width = 12;
			}
		});

		workbook.xlsx.writeBuffer().then((data) => {
			let blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
			saveAs(blob, `reporte-agentes-${monthName}-${this.currentSelectedYear}.xlsx`);
			this.addWarning("success", "Exito", "Reporte de agentes generado correctamente");
		});
	}
  
	parseDate(dateString: string): Date {
		const [day, month, year] = dateString.split('/').map(Number);
		return new Date(year, month - 1, day);
	}

  getParametrosDescuentoSubsidio(){
    this.paymentService.getParametrosDescuentoSubsidio().subscribe({
      next: (data) => {
        if (data.descuentos && data.descuentos.length > 0) {
          this.descuentosOptions = data.descuentos.map((d: number) => {
              return { label: `$${d.toFixed(2)}`, value: d };
          });
          this.descuentosOptions.unshift({ label: 'Sin descuento', value: 0 }); 
        } else {
          this.descuentosOptions = [{ label: 'Sin descuento', value: 0 }];
        }
      },
      error: (error) => {
        console.log(error)
      }
    })
  }

}
