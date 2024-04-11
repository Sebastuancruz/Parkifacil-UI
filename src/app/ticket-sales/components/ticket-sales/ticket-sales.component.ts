import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';

interface Product {
  id: number;
  user: string;
}

interface Amount {
  id: number;
  amount: string;
}

@Component({
  selector: 'app-ticket-sales',
  standalone: true,
  imports: [DropdownModule, FormsModule, InputTextModule, ButtonModule],
  templateUrl: './ticket-sales.component.html',
  styleUrl: './ticket-sales.component.scss'
})
export class TicketSalesComponent implements OnInit{

  selectedProduct: String | undefined;

  products: any[] | undefined;

  date = new Date();

  folio: string = "190109742612"

  selectedAmount: Amount | undefined;

  amount = [
    {id:1, amount:'50 horas'},
    {id:1, amount:'100 horas'},
    {id:1, amount:'150 horas'},
    {id:1, amount:'200 horas'},
    {id:1, amount:'250 horas'},
    {id:1, amount:'300 horas'},
];


  ngOnInit(): void {

    this.products = [
      {id:1, user: 'Tienda super centro', direccion:"Avenida Poniente 7 No. 73 Edif. . Int. 1 Local . Orizaba Centro, 94300 Orizaba, Veracruz"},
      {id:2, user: 'Similares', direccion:"Avenida Poniente 7 No. 73 Edif. . Int. 1 Local . Orizaba Centro, 94300 Orizaba, Veracruz"},
      {id:3, user: 'Abarrotes', direccion:"Avenida Poniente 7 No. 73 Edif. . Int. 1 Local . Orizaba Centro, 94300 Orizaba, Veracruz"},
      {id:3, user: '7/24', direccion:"Avenida Poniente 7 No. 73 Edif. . Int. 1 Local . Orizaba Centro, 94300 Orizaba, Veracruz"}
    ];

  }


}
