import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { LayoutService } from "./service/app.layout.service";
import { SplitButtonModule } from 'primeng/splitbutton';
import { AuthService } from '../auth/service/user.service';
import { Router } from '@angular/router';
import { SessionFacade } from '../auth/service/session.facade';

@Component({
    selector: 'app-topbar',
    templateUrl: './app.topbar.component.html',
})
export class AppTopBarComponent {
    private readonly authService = inject(AuthService);
    private readonly session = inject(SessionFacade);
    router = inject(Router);

    items: MenuItem[];
    name: string;

    @ViewChild('menubutton') menuButton!: ElementRef;

    @ViewChild('topbarmenubutton') topbarMenuButton!: ElementRef;

    @ViewChild('topbarmenu') menu!: ElementRef;

    constructor(public layoutService: LayoutService) {
        this.name = this.session.nombre;

        this.items = [
            {
                label: 'Cerrar sesión',
                icon: 'pi pi-sign-out',
                command: () => {
                    this.cerrarSesion();
                }
            },
            {
                label: 'Cambiar contraseña',
                icon: 'pi pi-key',
                command: () => {
                    void this.router.navigate(['home/cambiar-contrasena'])
                }
            },
        ];
    }

    cerrarSesion(){
        this.authService.logout();
    }

}
