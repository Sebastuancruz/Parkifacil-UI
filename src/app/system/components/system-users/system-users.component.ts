import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { SystemService } from '../../service/system.service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { CatalogUsersService } from 'src/app/catalog-users/service/catalogUsers.service';

@Component({
  selector: 'app-system-users',
  standalone: true,
  imports: [
    ToolbarModule, 
    TableModule, 
    ButtonModule, 
    InputTextModule, 
    DialogModule, 
    DropdownModule, 
    FormsModule, 
    ReactiveFormsModule,
    ToastModule
],
  templateUrl: './system-users.component.html',
  providers:[MessageService],
  styleUrl: './system-users.component.scss'
})
export class SystemUsersComponent implements OnInit{

  systemService = inject(SystemService)
  userService = inject(CatalogUsersService)

  visibleModal: boolean = false;

  cols: any[] = [];
	selectedProducts: any[] = [];
  products = []

  roles = [
    {id:1, rol:"ADMINISTRADOR"},
    {id:2, rol:"VENTAS"},
    {id:3, rol:"SISTEMA"},
    {id:6, rol:"AUDITOR MOVIL"},
    {id:8, rol:"AUDITOR WEB"}
  ]

  selectedRol: any;

  nuevoUsuarioForm: FormGroup; 


  constructor(
    private formBuilder: FormBuilder,
		private messageService: MessageService,
  ){}
  ngOnInit(): void {

    this.getUsuarios();
    this.createForm();
    
    this.cols = [
			{ field: 'nombre', header: 'Nombre' },
			{ field: 'Correo', header: 'Correo' },
			{ field: 'rol', header: 'Rol' },
	];

  }

  createForm(): FormGroup{
		return this.nuevoUsuarioForm = this.formBuilder.group({
			rol: [,],
			nombre: ['', Validators.required],
			email: ['', Validators.required],
      telefono: ['', Validators.required],
			password: ['', Validators.required],
      iniciales:['',Validators.required],
			passwordRepeat: ['',Validators.required],
		});
	}

  registrarUsuario(){

    if(this.nuevoUsuarioForm.valid && this.selectedRol){

      this.nuevoUsuarioForm.controls['rol'].setValue(this.selectedRol.id)
			let saveValue = this.nuevoUsuarioForm.value;

      if(saveValue.password !== saveValue.passwordRepeat){
				this.addWarning("warn",'Las contraseñas deben coincidir.', "Advertencia")
			}else{

        delete saveValue.passwordRepeat;

        JSON.stringify(saveValue);
			console.log(JSON.stringify(saveValue))
			this.userService.postNuevoAgente(saveValue).subscribe({
				next: (data) => {

          setTimeout(
            () => {
              this.getUsuarios()
            },
            1000 );

					this.addWarning('success','Usuario registrado correctamente.','Notificación')
				},
				error: (errorData) => {
					console.log(errorData);
					
					this.addWarning('error', errorData.error, "Advertencia")

				},
				complete: () => {
					this.nuevoUsuarioForm.reset();
					this.selectedRol = undefined;
					this.hideDialog();
				}
			})

      }
    }else{
      this.addWarning("warn",'Faltan datos por ingresar.', "Advertencia")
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
  }

  getUsuarios(){
    this.systemService.getUsuariosSistema().subscribe((data:any)=>{
      this.products = data;
      this.products.sort((a, b) => (a.id < b.id ? -1 : 1));
    })
  }

}
