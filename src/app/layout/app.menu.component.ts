import { OnInit, inject } from '@angular/core';
import { Component } from '@angular/core';
import { LayoutService } from './service/app.layout.service';
import { MenuItem } from 'primeng/api';
import { Router } from '@angular/router';

@Component({
    selector: 'app-menu',
    templateUrl: './app.menu.component.html'
})
export class AppMenuComponent implements OnInit {

    model: any[] = [];

    activeItem: MenuItem | undefined;
    router = inject(Router)

    constructor(public layoutService: LayoutService) { }

    ngOnInit() {

        if(sessionStorage.getItem("rol") == 'VENTAS'){
            this.model = [
                {
                    label: 'Ventas',
                    items: [
                        { label: 'Usuarios', icon: 'pi pi-fw pi-id-card', routerLink: ['/home/agentes'] },
                        { label: 'Venta de tickets', icon: 'pi pi-fw pi-ticket', routerLink: ['/home/venta-ticket'] },
                        { label: 'Saldo vendedores', icon: 'pi pi-fw pi-user', routerLink: ['/home/usuarios-ticket'] },
                        { label: 'Historial de ventas', icon: 'pi pi-fw pi-history', routerLink: ['/home/historial-ventas']},
                        { label: 'Actualización de multas', icon: 'pi pi-fw pi-wallet', routerLink: ['/home/cobro-multas']},
                    ]
                },
            ];

            this.router.navigate(['/home/agentes'])

        }
        
        if(sessionStorage.getItem("rol") == 'SISTEMA'){
            this.model = [
                {
                    label:'Sistema',
                    items:[
                        { label: 'Configuración', icon: 'pi pi-fw pi-cog', routerLink: ['/home/configuracion'] },
                        // { label: 'Usuarios de sistema', icon: 'pi pi-fw pi-users', routerLink: ['/home/usuarios-sistema'] },
                        { label: 'Parametros', icon: 'pi pi-fw pi-money-bill', routerLink: ['/home/parametros'] },
                        { label: 'Parametros ticket y multa', icon: 'pi pi-fw pi-info-circle', routerLink: ['/home/parametros-ticket-multa'] },
                        // { label: 'Auditoria', icon: 'pi pi-fw pi-info-circle', routerLink: ['/home/auditoria'] },
                    ]
                }
            ];

            this.router.navigate(['/home/configuracion'])
        }

        if(sessionStorage.getItem("rol") == 'ADMINISTRADOR'){
            this.model = [
                {
                    label:'Administrador',
                    items:[
                        { label: 'Usuarios de sistema', icon: 'pi pi-fw pi-users', routerLink: ['/home/usuarios-sistema'] },
                    ]
                }
            ];

            this.router.navigate(['/home/usuarios-sistema'])
        }
    }
}
