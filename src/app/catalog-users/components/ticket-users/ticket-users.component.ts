import { Component, Inject, OnInit, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { CatalogUsersService } from '../../service/catalogUsers.service';

@Component({
  selector: 'app-ticket-users',
  standalone: true,
  imports: [ToolbarModule, TableModule, InputTextModule, ButtonModule],
  templateUrl: './ticket-users.component.html',
  styleUrl: './ticket-users.component.scss'
})
export class TicketUsersComponent implements OnInit {

	catalogUsers = inject(CatalogUsersService)
	
	cols: any[] = [];
	selectedProducts: any[] = [];
	products = [
	]
	
	ngOnInit(): void {

		this.cols = [
			{ field: 'nombre', header: 'Nombre' },
			{ field: 'horas', header: 'Horas' },
			{ field: 'direccion', header:'Dirección'}
	];

	this.getSaldos();

	}

	getSaldos(){
		this.catalogUsers.getSaldos().subscribe((data: any)=>{
			this.products = data
			this.products.sort((a, b) => (a.id < b.id ? -1 : 1));

			console.log(this.products)
		})
	}

}
