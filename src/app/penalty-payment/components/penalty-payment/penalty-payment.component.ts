import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';

@Component({
  selector: 'app-penalty-payment',
  standalone: true,
  imports: [ToolbarModule, TableModule, ButtonModule, InputTextModule, DialogModule, DropdownModule, FormsModule],
  templateUrl: './penalty-payment.component.html',
  styleUrl: './penalty-payment.component.scss'
})
export class PenaltyPaymentComponent implements OnInit{

  visibleModal: boolean = false;

  cols: any[] = [];
	selectedProducts: any[] = [];
  products = [
		{
			id:1,
			nombre:"JETA 2022",
      tipo:"Fuga",
      estatus:"pagada"
		},
    {
			id:2,
			nombre:"JETA 2022",
      tipo:"Fuga",
      estatus:"pagada"
		},
    {
			id:3,
			nombre:"JETA 2022",
      tipo:"Fuga",
      estatus:"pagada"
		},
    {
			id:4,
			nombre:"JETA 2022",
      tipo:"Fuga",
      estatus:"pagada"
		},
    {
			id:5,
			nombre:"JETA 2022",
      tipo:"Fuga",
      estatus:"pagada"
		},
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

  vehiculo: string = "YKC91 - JETTA 2022"
  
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
