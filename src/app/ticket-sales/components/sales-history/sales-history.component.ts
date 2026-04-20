import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { FilterService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { CatalogUsersService } from 'src/app/catalog-users/service/catalogUsers.service';
import { FormsModule } from '@angular/forms';
import { CalendarModule } from 'primeng/calendar';
import { A, en } from '@fullcalendar/core/internal-common';
import { DialogModule } from 'primeng/dialog';
import { TicketSaleService } from '../../service/ticket-sales.service';
import { CsvService } from '../../service/csv.service';
import { DropdownModule } from 'primeng/dropdown';
import { Checkbox, CheckboxModule } from 'primeng/checkbox';
import { ToastModule } from 'primeng/toast';
import generatePDF from '../../../pdfReport/balance-sales-report';

interface Agente{
	id_usuario_plataforma: number,
	alias:string
	nombre: string,
	email: string,
	direccion: string,
	rol: string,
}

@Component({
	selector: 'app-sales-history',
	standalone: true,
	imports: [
	CommonModule,
    ToolbarModule, 
	TableModule, 
	InputTextModule, 
	ButtonModule,
	CalendarModule, 
	ReactiveFormsModule, 
	FormsModule,
	DialogModule,
	DropdownModule,
	CheckboxModule,
	ToastModule
	],
	providers:[MessageService],
	templateUrl: './sales-history.component.html',
	styleUrl: './sales-history.component.scss'
})
export class SalesHistoryComponent implements OnInit{
	ticketService = inject(TicketSaleService);
	catalogUsers = inject(CatalogUsersService);
	csvService = inject(CsvService);

	reportType: 'excel' | 'pdf' = 'pdf';

	vendedores: Agente[] = [];
	selectedVendedor:Agente | undefined;
	
	cols: any[] = [];
	selectedProducts: any[] = [];
	products = [
	]
	es:any;

	originalProducts = [
	]
	
	rangeDates = []; 


	month: number;
	year: number;
	totalSaldos: number;

	excelReportDialog: boolean = false;
	allSellers: boolean = false;

	constructor(private filterService: FilterService, private messageService: MessageService) { }
	ngOnInit(): void {
	const { month, year } = this.getCurrentMonthAndYear();
	this.month = month;
	this.year = year;
	this.getSaldos(month, year);
	this.getAgentesTicket();
	this.cols = [
			{ field: 'nombre', header: 'Nombre' },
			{ field: 'horas', header: 'Horas' },
			{ field: 'direccion', header:'Dirección'}
	];
	}

	generateExcelReport(){
		if(this.allSellers == false && this.selectedVendedor == undefined){
			this.addWarning('error', 'Seleccione un vendedor o todos los vendedores', 'Error');
			return;
		}

		let productsToUse = this.products.filter((product: any) => product.status === true);

		if (!this.allSellers && this.selectedVendedor) {
			productsToUse = productsToUse.filter((product: any) => product.agente?.nombre === this.selectedVendedor?.nombre);
		}

		if (productsToUse.length === 0) {
			this.addWarning('warn', 'No hay ventas para generar el reporte', 'Sin ventas');
			this.excelReportDialog = false;
			return;
		}

		let values = productsToUse.map((product: any) => {
			return {
				"folio de venta": product.folio_interno,
				"fecha de venta": product.fecha,
				"folio de pago": product.folio_municipio,
				"vendedor": product.agente.nombre,
				"monto": product.paquete
			}
		});

		let today = new Date();
		let day = today.getDate().toString().padStart(2, '0');
		let month = (today.getMonth() + 1).toString().padStart(2, '0');
		let year = today.getFullYear();
		let date = `${day}-${month}-${year}`;

		this.csvService.exportToCsv(values, `reporte_ventas_saldo_${date}.csv`);
		this.excelReportDialog = false;
	}

	generatePdfReport(){
		if(this.allSellers == false && this.selectedVendedor == undefined){
			this.addWarning('error', 'Seleccione un vendedor o todos los vendedores', 'Error');
			return;
		}

		let productsToUse = this.products.filter((product: any) => product.status === true);

		if (!this.allSellers && this.selectedVendedor) {
			productsToUse = productsToUse.filter((product: any) => product.agente?.nombre === this.selectedVendedor?.nombre);
		}

		if (productsToUse.length === 0) {
			this.addWarning('warn', 'No hay ventas para generar el reporte', 'Sin ventas');
			this.excelReportDialog = false;
			return;
		}

		let values = productsToUse.map((product: any) => {
			return {
				folio_interno: product.folio_interno,
				fecha: product.fecha,
				folio_municipio: product.folio_municipio,
				vendedor: product.agente.nombre,
				saldo_vendido: product.paquete
			}
		});

		let today = new Date();
		let day = today.getDate().toString().padStart(2, '0');
		let month = (today.getMonth() + 1).toString().padStart(2, '0');
		let year = today.getFullYear();
		let date = `${day}-${month}-${year}`;

		const total = productsToUse.reduce((sum: number, product: any) => sum + product.paquete, 0);

		let dateRangeStr = "";
		if (this.rangeDates && this.rangeDates.length > 0 && this.rangeDates[0]) {
			const startDateStr = this.rangeDates[0];
			let endDateStr = startDateStr;
			
			if (this.rangeDates[1]) {
				endDateStr = this.rangeDates[1];
			}
			
			dateRangeStr = startDateStr === endDateStr ? startDateStr : `${startDateStr}-${endDateStr}`;
		}

		generatePDF(values, this.formatCurrency(total), date, dateRangeStr, `reporte_ventas_saldo_${date}.pdf`);
		this.excelReportDialog = false;
	}

	formatCurrency(total: number): string {
		return total.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
	}

	getAgentesTicket(){
		this.ticketService.getAgentesTicket().subscribe((data: Agente[])=>{
			this.vendedores = data;
			this.vendedores.sort((a, b) => (a.id_usuario_plataforma < b.id_usuario_plataforma ? -1 : 1));
	
			console.log(this.vendedores)
		})
	}

	changeMonth(event:any){

		console.log(event)

		let month = event.month;
		let year = event.year;

		this.getSaldos(month, year);
	}

	getCurrentMonthAndYear(): { month: number, year: number } {
		const now = new Date();
		const month = now.getMonth() + 1; 
		const year = now.getFullYear();
	
		return { month, year };
	}
	

	getSaldos(month:number, year:number){
		this.catalogUsers.getHistorial(month,year).subscribe((data: any)=>{
			this.products = data
			this.products.sort((a, b) => (a.id > b.id ? -1 : 1));

			this.originalProducts = this.products;

			const totalSaldos = this.products
			.filter((product: any) => product.status === true) 
			.reduce((sum: number, product: any) => sum + product.paquete, 0);
		
			this.totalSaldos = totalSaldos;

		})
	}

	filterProducts(avent:any): void {
		console.log(avent)
		const [startDate, endDate] = this.rangeDates.map(this.parseDate);

		console.log(startDate)
		console.log(endDate)

		const filteredProducts = this.originalProducts.filter(product => {
			const productDate = this.parseDate(product.fecha);
			return productDate >= startDate && productDate <= endDate;
		});

		this.products = filteredProducts; 
	}

	clearProducts(){
		// this.products = this.originalProducts;
		this.getSaldos(this.month, this.year);
	}

	async todayProducts(){
		this.getSaldos(this.month, this.year);

		// this.filterToday();

		setTimeout(
			() => {
			this.filterToday()
			},
			500 );
		// console.log(this.rangeDates)


		// const today = new Date();
        // const todayString = `${today.getDate().toString().padStart(2, '0')}/${(today.getMonth() + 1).toString().padStart(2, '0')}/${today.getFullYear()}`;

        // this.products = this.originalProducts.filter(product => product.fecha === todayString);
		

		// this.getSaldos(this.month, this.year);

	}

	filterToday(){
		let today = this.rangeDates
		today[1] = this.rangeDates[0];

		const [startDate, endDate] = today.map(this.parseDate);
		
		const filteredProducts = this.originalProducts.filter(product => {
			const productDate = this.parseDate(product.fecha);
			return productDate >= startDate && productDate <= endDate;
		});

		this.products = filteredProducts; 

		const totalSaldos = this.products
			.filter((product: any) => product.status === true) 
			.reduce((sum: number, product: any) => sum + product.paquete, 0);
		
			this.totalSaldos = totalSaldos;
	}

	parseDate(dateString: string): Date {
		// console.log(dateString)
		const [day, month, year] = dateString.split('/').map(Number);
		return new Date(year, month - 1, day);
	}	

	addWarning(severity: string,message: string, resumen: string){
		this.messageService.add({ severity: severity, summary: resumen, 
		detail: message });
	}
}

