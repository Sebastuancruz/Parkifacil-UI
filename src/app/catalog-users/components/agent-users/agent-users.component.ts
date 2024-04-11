import { Component, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';

@Component({
  selector: 'app-agent-users',
  standalone: true,
  imports: [ToolbarModule, TableModule, InputTextModule, ButtonModule],
  templateUrl: './agent-users.component.html',
  styleUrl: './agent-users.component.scss'
})
export class AgentUsersComponent implements OnInit {
	ngOnInit(): void {

		this.cols = [
			{ field: 'nombre', header: 'Nombre' },
			{ field: 'correo', header: 'Correo' },
      { field: 'tipo', header: 'Tipo agente' },
    ];

	}

	cols: any[] = [];
	selectedProducts: any[] = [];
	products = [
		{
			id:1,
			nombre:"Ejemplo Agente Multas",
			correo:"agente@parkifacil.com",
      tipo:"Agente multas"
		},
    {
			id:2,
			nombre:"Ejemplo Agente Tickets",
			correo:"agente@parkifacil.com",
      tipo:"Agente tickets"
		},
    {
			id:1,
			nombre:"Ejemplo Agente Multas",
			correo:"agente@parkifacil.com",
      tipo:"Agente multas"
		},
    {
			id:2,
			nombre:"Ejemplo Agente Tickets",
			correo:"agente@parkifacil.com",
      tipo:"Agente tickets"
		},
    {
			id:1,
			nombre:"Ejemplo Agente Multas",
			correo:"agente@parkifacil.com",
      tipo:"Agente multas"
		},
    {
			id:2,
			nombre:"Ejemplo Agente Tickets",
			correo:"agente@parkifacil.com",
      tipo:"Agente tickets"
		},
    {
			id:1,
			nombre:"Ejemplo Agente Multas",
			correo:"agente@parkifacil.com",
      tipo:"Agente multas"
		},
    {
			id:2,
			nombre:"Ejemplo Agente Tickets",
			correo:"agente@parkifacil.com",
      tipo:"Agente tickets"
		},
	]

}
