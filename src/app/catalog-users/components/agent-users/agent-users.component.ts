
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { JsonRequestError } from '@fullcalendar/core';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { Dropdown, DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { CatalogUsersService } from '../../service/catalogUsers.service';
import { DividerModule } from 'primeng/divider';
import { InputMaskModule } from 'primeng/inputmask';

interface Rol{
	id:number,
	rol:string,
	clave: string
}

interface Agente{
	id_usuario_plataforma: number,
	nombre: string,
	email: string,
	rol: string,
}

@Component({
  selector: 'app-agent-users',
  standalone: true,
  imports: [
	ToolbarModule, 
	TableModule, 
	InputTextModule, 
	ButtonModule, 
	DialogModule, 
	DropdownModule, 
	FormsModule,
	ReactiveFormsModule,
	ToastModule,
	DividerModule,
	InputMaskModule
],
 providers:[MessageService],
  templateUrl: './agent-users.component.html',
  styleUrl: './agent-users.component.scss'
})

export class AgentUsersComponent implements OnInit {

	userService = inject(CatalogUsersService);
	
	cols: any[] = [];
	selectedProducts: any[] = [];
	products:Agente[]
	roles = [
		{id:4, rol:"Vendedor de tickets", clave:"AGENTE_TICKETS"},
		{id:5, rol:"Agente de multas", clave:"AGENTE_MULTAS"},
	]

	selectedRol: Rol | undefined;
	
	visibleModal: boolean = false;
	
	nuevoAgenteForm: FormGroup; 

	constructor(
		private formBuilder: FormBuilder,
		private messageService: MessageService,
	){}

	ngOnInit(): void {
		this.createForm()
		this.getAgentes()

		this.cols = [
			{ field: 'nombre', header: 'Nombre' },
			{ field: 'correo', header: 'Correo' },
			{ field: 'tipo', header: 'Tipo agente'},
		];
	}

	createForm(): FormGroup{
		return this.nuevoAgenteForm = this.formBuilder.group({
			rol: ['',],
			nombre: ['', Validators.required],
			email: ['', Validators.required],
			telefono: ['', Validators.required],
			calle: ['', Validators.required],
			numero: ['', Validators.required],
			colonia: ['', Validators.required],
			cp: ['', Validators.required],
			municipio: ['', Validators.required],
			password: ['', Validators.required],
			passwordRepeat: ['', Validators.required],
		});
	}

	getAgentes(){
		this.userService.getAgentes().subscribe({
			next: (data) =>{

				this.products = data
				this.products.sort((a, b) => (a.id_usuario_plataforma < b.id_usuario_plataforma ? -1 : 1));

			},error(err) {
				this.addWarning("error",'Error al obtener agentes disponibles.', 'Error')
			},complete() {
				
			},
		})
	}


	registrarAgente(){

		if(this.nuevoAgenteForm.valid && this.selectedRol){

			this.nuevoAgenteForm.controls['rol'].setValue(this.selectedRol.id)
			let saveValue = this.nuevoAgenteForm.value;

			if(saveValue.password !== saveValue.passwordRepeat){
				this.addWarning("warn",'Las contraseñas deben coincidir.', "Advertencia")
			}else{

			delete saveValue.passwordRepeat;

			JSON.stringify(saveValue);
			console.log(JSON.stringify(saveValue))
			this.userService.postNuevoAgente(saveValue).subscribe({
				next: (data) => {
					this.getAgentes();
					this.addWarning('success','Agente registrado correctamente.','Notificación')
				},
				error: (errorData) => {
					console.log(errorData);
					
					this.addWarning('error', errorData.error, "Advertencia")

				},
				complete: () => {
					this.nuevoAgenteForm.reset();
					this.selectedRol = undefined;
					this.hideDialog();
				}
			})

			}
			
		}else{
			this.addWarning("warn",'Favor de ingresar todos los campos.', "Advertencia")
		}

	}

	addWarning(severity: string,message: string, resumen: string){
		this.messageService.add({ severity: severity, summary: resumen, 
		detail: message });
	}

	
	showDialog(): void{
		this.visibleModal = true;
	}

	hideDialog(): void{
		this.visibleModal = false;
		this.nuevoAgenteForm.reset();
		this.selectedRol = undefined;
	}

}
