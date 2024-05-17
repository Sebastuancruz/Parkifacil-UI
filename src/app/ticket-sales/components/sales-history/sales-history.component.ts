import { Component, OnInit, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { CatalogUsersService } from 'src/app/catalog-users/service/catalogUsers.service';


@Component({
  selector: 'app-sales-history',
  standalone: true,
  imports: [
    ToolbarModule, TableModule, InputTextModule, ButtonModule
  ],
  templateUrl: './sales-history.component.html',
  styleUrl: './sales-history.component.scss'
})
export class SalesHistoryComponent implements OnInit{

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
		this.catalogUsers.getHistorial().subscribe((data: any)=>{
			this.products = data
			this.products.sort((a, b) => (a.id < b.id ? -1 : 1));

			console.log(this.products)
		})
	}

}
