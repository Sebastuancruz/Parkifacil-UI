import { OnInit } from '@angular/core';
import { Component } from '@angular/core';
import { LayoutService } from './service/app.layout.service';

@Component({
    selector: 'app-menu',
    templateUrl: './app.menu.component.html'
})
export class AppMenuComponent implements OnInit {

    model: any[] = [];

    constructor(public layoutService: LayoutService) { }

    ngOnInit() {
        this.model = [
            {
                label: 'Ventas',
                items: [
                    { label: 'Agentes', icon: 'pi pi-fw pi-id-card', routerLink: ['/home/agentes'] },
                    { label: 'Saldo agentes ticket', icon: 'pi pi-fw pi-user', routerLink: ['/home/usuarios-ticket'] },
                    { label: 'Venta de tickets', icon: 'pi pi-fw pi-ticket', routerLink: ['/home/venta-ticket'] },
                    { label: 'Cobro de multas', icon: 'pi pi-fw pi-wallet', routerLink: ['/home/cobro-multas']}
                ]
            },
            {
                label:'Sistema',
                items:[
                    { label: 'Configuración', icon: 'pi pi-fw pi-cog', routerLink: ['/home/configuracion'] },
                    { label: 'Usuarios de sistema', icon: 'pi pi-fw pi-users', routerLink: ['/home/usuarios-sistema'] },
                    { label: 'Costo hora ciudadano', icon: 'pi pi-fw pi-money-bill', routerLink: ['/home/costo-hora'] },
                    { label: 'Auditoria', icon: 'pi pi-fw pi-info-circle', routerLink: ['/home/auditoria'] },
                ]
            }
        ];
    }
}
