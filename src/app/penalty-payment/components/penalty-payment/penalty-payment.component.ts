import { PaymentService } from './../../service/penalty-payment.service';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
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
  imports: [ToolbarModule, TableModule, ButtonModule, InputTextModule, InputTextareaModule, DialogModule, DropdownModule, FormsModule, ToastModule,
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

  // Motivo del subsidio aprobado, se muestra en el dialog de la multa
  // cuando el status es 'SUBSIDIADA'. Vacío en cualquier otro caso.
  motivoSubsidioMulta: string = '';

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

  // Estado para la solicitud de subsidio
  solicitarSubsidioModal: boolean = false;
  motivoSubsidio: string = '';
  idMultaSolicitud: number | undefined;
  folioMultaSolicitud: string | undefined;
  enviandoSolicitud: boolean = false;

  // Set de IDs de multas con solicitud de subsidio (cualquier estatus).
  // Se usa para deshabilitar el botón "Solicitar subsidio" en la lista
  // aplicando la regla "una sola vez por multa".
  multasConSolicitud: Set<number> = new Set<number>();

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

    this.cargarMultasConSolicitud();

  }

  /**
   * Carga el set de IDs de multas que ya tienen una solicitud de
   * subsidio registrada (cualquier estatus). Sirve para deshabilitar
   * el botón "Solicitar subsidio" aplicando la regla "una sola vez".
   */
  cargarMultasConSolicitud(): void {
    this.paymentService.getMultasConSolicitud().subscribe({
      next: (ids: number[]) => {
        this.multasConSolicitud = new Set<number>(ids || []);
      },
      error: (err) => {
        // No bloqueamos la pantalla por esto; solo lo dejamos en set vacío
        console.error('Error al cargar multas con solicitud de subsidio', err);
        this.multasConSolicitud = new Set<number>();
      }
    });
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
    // Reseteamos el rango seleccionado para que la próxima vez que se abra
    // el modal no aparezca una selección vieja "pegada" en el input.
    // Si el usuario solo abrió el modal para ver y lo cerró sin generar
    // el reporte, queremos que el input esté vacío.
    this.reportPaymentDates = [];
  }

  async generatePaymentReport(){

    if(!this.reportPaymentDates[0] || !this.reportPaymentDates[1]){
      this.addWarning("error", "Favor de ingresar un rango de fechas","Error")
      return;
    }

    const data = await this.getPayedFines();

  let total = data.reduce((acc, product) => acc + product.monto, 0);
  let formattedTotal = this.formatCurrency(total);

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

  // Cambio 1: el archivo debe llevar la fecha del rango seleccionado
  // (no la fecha en que se genera el reporte), para que refleje el
  // periodo de las multas que se están reportando.
  const fileName = this.buildMultasFilename('multas-pagadas', 'pdf');
  const datePart = this.formatDatePart(this.parseRangeStartDate(this.reportPaymentDates));

  generatePDF(data, formattedTotal, data.length ,datePart, true, fileName);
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

    this.printProducts.sort((a, b) => (b.id > a.id ? -1 : 1));

    let fixPrintProducts = this.printProducts.map((product)=>{
      if(product.status === 'PENDIENTE'){
        product.monto = 0;
      }
      return product;
    })

    let total = fixPrintProducts.reduce((acc, product) => acc + product.monto, 0);
    let formattedTotal = this.formatCurrency(total);

    // Cambio 1 + 2: el archivo se nombra según el filtro aplicado.
    //   - Sin agente: usa la fecha del rango (o el mes actual si no hay rango).
    //   - Con agente: usa la fecha actual + nombre del agente.
    const fileName = this.buildMultasFilename('multas', 'pdf', this.selectedAgente);
    const datePart = this.formatDatePart(this.resolveReportDate(this.selectedAgente));

    generatePDF(fixPrintProducts, formattedTotal, this.printProducts.length ,datePart, false, fileName);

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

    // Mismo tratamiento que generateReport(): nombre según filtro.
    const fileName = this.buildMultasFilename('multas', 'csv', this.selectedAgente);

    this.csvService.exportToCsv(values, fileName);

    this.visibleReportModal = false
    this.selectedAgente = undefined;
  }

  /**
   * Construye el nombre del archivo para un reporte de multas.
   *
   * Reglas:
   *  - Con agente seleccionado: usa la fecha actual + nombre del agente
   *    (porque el reporte de un agente cubre normalmente un periodo
   *    más amplio y queremos registrar cuándo se generó).
   *  - Sin agente y con rango seleccionado (rangeDates): usa la fecha
   *    de inicio del rango, que es la "fecha del reporte" que el usuario
   *    está consultando.
   *  - Sin agente y sin rango: usa la fecha actual como fallback.
   *
   * Ejemplos:
   *   buildMultasFilename('multas', 'pdf')            -> multas-29-7-2026.pdf
   *   buildMultasFilename('multas', 'pdf', agente)   -> multas-6-8-2026-Juan_Perez.pdf
   *   buildMultasFilename('multas-pagadas', 'pdf')   -> multas-pagadas-29-7-2026.pdf
   */
  private buildMultasFilename(prefix: string, ext: 'pdf' | 'csv', agente?: any): string {
    const date = this.resolveReportDate(agente);
    const datePart = this.formatDatePart(date);

    if (agente && agente.nombre) {
      const nombreLimpio = this.sanitizeFilename(agente.nombre);
      return `${prefix}-${datePart}-${nombreLimpio}.${ext}`;
    }

    return `${prefix}-${datePart}.${ext}`;
  }

  /**
   * Resuelve qué fecha se debe usar para nombrar el archivo, según
   * las reglas descritas en buildMultasFilename.
   */
  private resolveReportDate(agente?: any): Date {
    if (agente) {
      // Cambio 2: con agente, la fecha es la de generación del reporte.
      return new Date();
    }
    if (this.rangeDates && this.rangeDates[0]) {
      // Cambio 1: con rango seleccionado, la fecha es la del rango.
      return this.parseRangeStartDate(this.rangeDates);
    }
    return new Date();
  }

  /**
   * Parsea la fecha de inicio de un rango de PrimeNG.
   *  - Si recibe un array de Date, devuelve el primer Date.
   *  - Si recibe un array de string (dataType="string" en el p-calendar),
   *    parsea "dd/mm/yyyy" a un Date.
   */
  private parseRangeStartDate(range: any[]): Date {
    const first = range[0];
    if (first instanceof Date) {
      return first;
    }
    if (typeof first === 'string') {
      const parts = first.split('/');
      if (parts.length === 3) {
        const d = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        const y = parseInt(parts[2], 10);
        const date = new Date(y, m, d);
        if (!isNaN(date.getTime())) {
          return date;
        }
      }
    }
    return new Date();
  }

  /**
   * Convierte una fecha al formato "D-M-YYYY" (sin padding de ceros,
   * igual que el formato que ya usaba el código).
   */
  private formatDatePart(date: Date): string {
    return `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;
  }

  /**
   * Limpia un string para usarlo como parte de un nombre de archivo:
   *  - Quita acentos / marcas diacríticas.
   *  - Reemplaza espacios por guiones bajos.
   *  - Elimina caracteres no seguros (deja solo letras, números, _ y -).
   */
  private sanitizeFilename(input: string): string {
    return (input || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9_-]/g, '');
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

    // Si la multa podría tener un subsidio aprobado, cargamos el motivo
    // para mostrarlo en el dialog. La regla es: si la solicitud de
    // subsidio está AUTORIZADA, mostramos el motivo. Esto cubre:
    //   - status = 'SUBSIDIADA' (caso normal)
    //   - monto = 0 con pagada = false (caso inconsistente o pendiente
    //     de pago, pero con solicitud aprobada previamente)
    this.motivoSubsidioMulta = '';
    const podriaTenerSubsidio =
      product.status === 'SUBSIDIADA' ||
      (product.monto === 0 && !product.pagada);
    if (podriaTenerSubsidio && product.id) {
      this.cargarMotivoSubsidio(product.id);
    }
  }

  /**
   * Carga la solicitud de subsidio de la multa y, si está AUTORIZADA,
   * guarda el motivo_subsidio para mostrarlo en el dialog.
   * Si la solicitud no existe, no está aprobada, o la llamada falla,
   * simplemente no se muestra el input.
   */
  cargarMotivoSubsidio(idMulta: number): void {
    this.paymentService.getSolicitudPorMulta(idMulta).subscribe({
      next: (data) => {
        console.log('[MotivoSubsidio] respuesta:', data);
        // Solo mostramos el motivo si la solicitud fue AUTORIZADA
        if (data && data.estatus === 'AUTORIZADA') {
          this.motivoSubsidioMulta = data.motivo_subsidio || '';
        } else {
          this.motivoSubsidioMulta = '';
        }
      },
      error: (err) => {
        console.error('Error al cargar motivo de subsidio', err);
        this.motivoSubsidioMulta = '';
      }
    });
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
    this.motivoSubsidioMulta = '';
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

    this.paymentService.pagarMulta(this.idMulta, Number(this.session.id), folioPago, fechaPago, descuentoAplicado).subscribe({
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

  /**
   * Abre el modal de solicitud de subsidio para una multa específica.
   * El botón queda deshabilitado si la multa ya está pagada o subsidiada.
   * Si ya existe una solicitud pendiente para esta multa, el backend
   * lo detecta y devuelve el error correspondiente.
   * Regla "una sola vez": si la multa ya tiene cualquier solicitud
   * (PENDIENTE/AUTORIZADA/RECHAZADA), el botón está deshabilitado.
   */
  abrirModalSolicitudSubsidio(product: any): void {
    if (product.pagada) {
      this.addWarning("warn", "La multa ya fue pagada, no se puede solicitar subsidio", "Aviso");
      return;
    }
    if (product.status === 'SUBSIDIADA' || product.status === 'PAGADA') {
      this.addWarning("warn", "La multa ya fue pagada o subsidiada", "Aviso");
      return;
    }
    if (product.status === 'SUBSIDIO RECHAZADO') {
      this.addWarning(
        "warn",
        "Esta multa ya tiene una solicitud de subsidio rechazada. No se puede solicitar otra vez.",
        "Aviso"
      );
      return;
    }

    this.idMultaSolicitud = product.id;
    this.folioMultaSolicitud = product.folio_multa;
    this.motivoSubsidio = '';
    this.solicitarSubsidioModal = true;
  }

  /**
   * Indica si el botón "Solicitar subsidio" debe pintarse en rojo
   * (cuando la solicitud de esa multa ya fue RECHAZADA por el Tesorero).
   */
  esSubsidioRechazado(product: any): boolean {
    return product && product.status === 'SUBSIDIO RECHAZADO';
  }

  /**
   * Indica si el botón debe estar deshabilitado.
   * - Si la multa está pagada/subsidiada → deshabilitado
   * - Si tiene cualquier solicitud registrada (regla "una sola vez") → deshabilitado
   * - En otro caso → habilitado
   */
  esBotonSubsidioDeshabilitado(product: any): boolean {
    if (!product) return true;
    if (product.pagada) return true;
    if (product.status === 'SUBSIDIADA' || product.status === 'PAGADA') return true;
    if (this.multasConSolicitud.has(product.id)) return true;
    return false;
  }

  cerrarModalSolicitudSubsidio(): void {
    this.solicitarSubsidioModal = false;
    this.motivoSubsidio = '';
    this.idMultaSolicitud = undefined;
    this.folioMultaSolicitud = undefined;
  }

  confirmarSolicitudSubsidio(): void {
    if (!this.idMultaSolicitud) {
      this.addWarning("error", "No se ha seleccionado una multa", "Error");
      return;
    }

    const motivo = (this.motivoSubsidio || '').trim();
    if (motivo.length < 5) {
      this.addWarning("error", "El motivo del subsidio debe tener al menos 5 caracteres", "Error");
      return;
    }
    if (motivo.length > 1000) {
      this.addWarning("error", "El motivo del subsidio no debe exceder los 1000 caracteres", "Error");
      return;
    }

    this.enviandoSolicitud = true;

    this.paymentService.solicitarSubsidio(this.idMultaSolicitud, motivo).subscribe({
      next: (data) => {
        this.enviandoSolicitud = false;

        this.addWarning(
          "success",
          "Solicitud de subsidio enviada. Será revisada por el Tesorero Municipal.",
          "Solicitud enviada"
        );

        // Bitácora en front (el back ya registra la suya, pero dejamos el front consistente)
        let bitacora = {
          usuario: this.session.nombre,
          movimiento: "SOLICITUD_SUBSIDIO",
          multa: this.idMultaSolicitud
        };
        this.paymentService.postBitacoraMulta(bitacora).subscribe({
          next: () => {},
          error: () => {}
        });

        // Marcamos la multa como pendiente de subsidio localmente
        if (data && data.id_multa) {
          this.multasConSolicitud.add(data.id_multa);
        }
        // Refrescamos también desde el back por si hay otras solicitudes
        this.cargarMultasConSolicitud();

        this.cerrarModalSolicitudSubsidio();
        // Refrescamos la lista para que se vea el nuevo status SUBSIDIAR
        this.getMultas(this.currentSelectedMonth, this.currentSelectedYear);
      },
      error: (errorData) => {
        this.enviandoSolicitud = false;
        const msg = (errorData && errorData.error && errorData.error.message)
          ? errorData.error.message
          : (typeof errorData.error === 'string' ? errorData.error : "Error al enviar la solicitud de subsidio");
        this.addWarning("error", msg, "Error");
      }
    });
  }

}
