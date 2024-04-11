import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DividerModule } from 'primeng/divider';
import { FieldsetModule } from 'primeng/fieldset';
import { InputTextModule } from 'primeng/inputtext';
import { SliderModule } from 'primeng/slider';

@Component({
  selector: 'app-citizen-payment',
  standalone: true,
  imports: [FieldsetModule, InputTextModule, ButtonModule, DividerModule, CalendarModule],
  templateUrl: './citizen-payment.component.html',
  styleUrl: './citizen-payment.component.scss'
})
export class CitizenPaymentComponent {

  rangeValues: number[] = [20, 80];

}
