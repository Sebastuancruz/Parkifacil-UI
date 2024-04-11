import { Component, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';

@Component({
  selector: 'app-ticket-users',
  standalone: true,
  imports: [ToolbarModule, TableModule, InputTextModule, ButtonModule],
  templateUrl: './ticket-users.component.html',
  styleUrl: './ticket-users.component.scss'
})
export class TicketUsersComponent implements OnInit {
	
	cols: any[] = [];
	selectedProducts: any[] = [];
	products = [
		{
			id:1,
			nombre:"Tienda1",
			horas:100,
			direccion:"Avenida Poniente 7 No. 73 Local 1."
		},
		{
			id:2,
			nombre:"Tienda2",
			horas:200,
			direccion:"Avenida Poniente 7 No. 73 Local 1."
		},
		{
			id:3,
			nombre:"Tienda3",
			horas:50,
			direccion:"Avenida Poniente 7 No. 73 Local 1."
		},
		{
			id:4,
			nombre:"Tienda4",
			horas:150,
			direccion:"Avenida Poniente 7 No. 73 Local 1."
		},
		{
			id:5,
			nombre:"Tienda5",
			horas:250,
			direccion:"Avenida Poniente 7 No. 73 Local 1."
		},
		{
			id:2,
			nombre:"Tienda2",
			horas:200,
			direccion:"Avenida Poniente 7 No. 73 Local 1."
		},
		{
			id:3,
			nombre:"Tienda3",
			horas:50,
			direccion:"Avenida Poniente 7 No. 73 Local 1."
		},
		{
			id:4,
			nombre:"Tienda4",
			horas:150,
			direccion:"Avenida Poniente 7 No. 73 Local 1."
		},
		{
			id:5,
			nombre:"Tienda5",
			horas:250,
			direccion:"Avenida Poniente 7 No. 73 Local 1."
		},
	]
	
	ngOnInit(): void {

		this.cols = [
			{ field: 'nombre', header: 'Nombre' },
			{ field: 'horas', header: 'Horas' },
			{ field: 'direccion', header:'Dirección'}
	];

	}

}
