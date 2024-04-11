import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { Checkbox, CheckboxModule } from 'primeng/checkbox';
import { PasswordModule } from 'primeng/password';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [PasswordModule, CheckboxModule, ButtonModule],
  templateUrl: './login.component.html',
  // styleUrl: './login.component.scss'
  styles: [`
  :host ::ng-deep .pi-eye,
  :host ::ng-deep .pi-eye-slash {
      transform:scale(1.6);
      margin-right: 1rem;
      color: var(--primary-color) !important;
  }
`]
})
export class LoginComponent {

  valCheck: string[] = ['remember'];

  password!: string;


}
