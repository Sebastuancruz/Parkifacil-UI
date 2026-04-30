import { filter } from 'rxjs';
import { Product } from 'src/app/demo/api/product';
import { Component, Inject, OnInit, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { CatalogUsersService } from '../../service/catalogUsers.service';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TicketSaleService } from 'src/app/ticket-sales/service/ticket-sales.service';
import { TooltipModule } from 'primeng/tooltip';
import { JwtUsuarioModelLogin } from 'src/app/auth/models/jwtUsuarioModelLogin';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { JwtResponseModel } from 'src/app/auth/models/jwtResponseModel';
import { PasswordModule } from 'primeng/password';
import { InputSwitchModule } from 'primeng/inputswitch';
import { SessionFacade } from 'src/app/auth/service/session.facade';



@Component({
selector: 'app-ticket-users',
standalone: true,
imports: [
	ToolbarModule, 
	TableModule, 
	InputTextModule, 
	ButtonModule,
	DialogModule,
	ToastModule,
	TooltipModule,
	FormsModule,
	ReactiveFormsModule,
	PasswordModule,
	InputSwitchModule
],
providers:[MessageService],
templateUrl: './ticket-users.component.html',
styleUrl: './ticket-users.component.scss'
})
export class TicketUsersComponent implements OnInit {
	ticketService = inject(TicketSaleService);
	catalogUsers = inject(CatalogUsersService)
	
	cols: any[] = [];
	historyCols: any[] = [];
	selectedProducts: any[] = [];
	products = []
	history = []
	venta:any;

	visible: boolean = false;
	authorizationModal: boolean = false;

	header: string;
	user:string = undefined;
	password:string = undefined;
	
	constructor(private messageService: MessageService){}
	private readonly session = inject(SessionFacade);
	ngOnInit(): void {

	this.getSaldos();

	this.cols = [
			{ field: 'nombre', header: 'Nombre' },
			{ field: 'horas', header: 'Horas' },
			{ field: 'direccion', header:'Dirección'}
	];

	this.historyCols = [
		{ field: 'fecha', header: 'Fecha' },
		{ field: 'saldo', header:'Saldo'}
	];
	}

	getSaldos(){
		this.catalogUsers.getSaldos().subscribe((data: any)=>{
			this.products = data.filter(product => product.agente.activo)
			this.products.sort((a, b) => (a.id < b.id ? -1 : 1));

			console.log(this.products)
		})
	}

	editProduct(product: any){
		let idAgente = product.agente.id
		this.header = `Vendedor: ${product.agente.nombre}`

		this.catalogUsers.getHistorialAgente(idAgente).subscribe((data)=>{
			console.log(data)
			this.history = data;
			this.history.sort((a, b) => (a.id > b.id ? -1 : 1));
		})
		this.visible = true
	}

	openAuthModal(product: any){
		this.venta = product;
		this.authorizationModal = true;
	}

	solicitarAutorizacion(){

		if(!this.user || !this.password){
			this.addWarning("error",'Por favor llene todos los campos.', "Error")
			return;

		}

		let auth:JwtUsuarioModelLogin = {
			email: this.user,
			password: this.password
		}

		this.catalogUsers.postAutorizacion(auth).subscribe({
			next: (data:JwtResponseModel) => {

				if(data.rol != 'ADMINISTRADOR'){
					this.addWarning("error",'Usuario no autorizado.', "Error")
					return;
				}

				this.authorizationModal = false;
				this.eliminarVenta(this.venta)
			},
			error: (err) => {
				this.addWarning("error",'Error al autorizar eliminación.', "Error")
			}
		})
		
	}


	eliminarVenta(product: any){
		console.log(product)
		try{
			this.catalogUsers.deleteVenta(product.id).subscribe((data)=>{

				let bitacora = {
					usuario: this.session.nombre,
					vendedor: product.agente.nombre,
					movimiento: 'REVOCACIÓN DE SALDO',
					saldo: product.paquete,
				}

				this.venta = undefined;
				this.user = undefined;
				this.password = undefined;

				this.ticketService.postBitacoraVentas(bitacora).subscribe({
					next: (data) => {}
				})

			});
			this.visible = false;
			this.addWarning("success",'Venta cancelada correctamente.', "Mensaje")



		}catch(err){
			this.addWarning("error",'Error al eliminar venta.', "Error")
		}
		setTimeout(() => {
			this.getSaldos();
		}, 1000);
	}

	addWarning(severity: string,message: string, resumen: string){
		this.messageService.add({ severity: severity, summary: resumen, 
		detail: message });
	}

	onComisionChange(product: any){
		this.ticketService.putCambiarStatusComision(product.id, product.comision).subscribe({
			next: (data) => {
				if(product.comision){
					this.addWarning("success",'Comisión activada.', "Mensaje")
				}else{
					this.addWarning("success",'Comisión desactivada.', "Mensaje")
				}
			},
			error: (err) => {
				this.addWarning("error",'Error al actualizar comisión.', "Error")
			}
		})
	}
}
