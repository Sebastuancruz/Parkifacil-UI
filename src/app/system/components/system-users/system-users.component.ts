import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';

@Component({
  selector: 'app-system-users',
  standalone: true,
  imports: [ToolbarModule, TableModule, ButtonModule, InputTextModule, DialogModule, DropdownModule, FormsModule],
  templateUrl: './system-users.component.html',
  styleUrl: './system-users.component.scss'
})
export class SystemUsersComponent implements OnInit{

  visibleModal: boolean = false;

  cols: any[] = [];
	selectedProducts: any[] = [];
  products = [
		{
			id:1,
			nombre:"Maria Alondra Amaro Reyes",
			correo:"ventas@gmail.com",
      rol:"Venta de tickets"
		},
		{
			id:2,
			nombre:"Gabriel Rodriguez Vasquez",
			correo:"sistemas@gmail.com",
      rol:"Sistema"
		},
		{
			id:3,
			nombre:"Rosa Maria Gomez Lopez",
      correo:"admin@gmail.com",
      rol:"Administrador"
		},
	]

  roles = [
    {id:1, rol:"Administrador"},
    {id:2, rol:"Ventas"},
    {id:3, rol:"Sistema"}
  ]

  selectedRol: any;

  ngOnInit(): void {
    
    this.cols = [
			{ field: 'nombre', header: 'Nombre' },
			{ field: 'Correo', header: 'Correo' },
			{ field: 'rol', header: 'Rol' },
	];

  }

  showDialog(): void{
    this.visibleModal = true;
  }

  hideDialog(): void{
    this.visibleModal = false;
  }

}
