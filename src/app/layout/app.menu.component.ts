import { OnInit, inject } from '@angular/core';
import { Component } from '@angular/core';
import { LayoutService } from './service/app.layout.service';
import { MenuItem } from 'primeng/api';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';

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

        let rol = sessionStorage.getItem("rol");

        switch(rol){
            case 'ACCESO_MAESTRO':
               
            this.model = [
                {
                    label: 'ACCESO MAESTRO',
                    items: [
                        { label: 'Usuarios de sistema', icon: 'pi pi-fw pi-users', routerLink: ['/home/usuarios-sistema'] },
                        { label: 'Usuarios', icon: 'pi pi-fw pi-id-card', routerLink: ['/home/agentes'] },
                        { label: 'Venta de tickets', icon: 'pi pi-fw pi-ticket', routerLink: ['/home/venta-ticket'] },
                        { label: 'Saldo vendedores', icon: 'pi pi-fw pi-user', routerLink: ['/home/usuarios-ticket'] },
                        { label: 'Actualización de multas', icon: 'pi pi-fw pi-wallet', routerLink: ['/home/cobro-multas']},
                        { label: 'Configuración', icon: 'pi pi-fw pi-cog', routerLink: ['/home/configuracion'] },
                        { label: 'Parametros', icon: 'pi pi-fw pi-money-bill', routerLink: ['/home/parametros'] },
                        { label: 'Parametros ticket y multa', icon: 'pi pi-fw pi-info-circle', routerLink: ['/home/parametros-ticket-multa']},
                        { label: 'Motivos de multa', icon: 'pi pi-fw pi-book', routerLink: ['/home/motivos-multa'] },
                    ]
                },
            ];

            this.router.navigate(['/home/usuarios-sistema'])

                break;
            case 'VENTAS':
                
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

                break;
            case 'SISTEMA':
                
            this.model = [
                {
                    label:'Sistema',
                    items:[
                        { label: 'Configuración', icon: 'pi pi-fw pi-cog', routerLink: ['/home/configuracion'] },
                        // { label: 'Usuarios de sistema', icon: 'pi pi-fw pi-users', routerLink: ['/home/usuarios-sistema'] },
                        { label: 'Parametros', icon: 'pi pi-fw pi-money-bill', routerLink: ['/home/parametros'] },
                        { label: 'Parametros ticket y multa', icon: 'pi pi-fw pi-info-circle', routerLink: ['/home/parametros-ticket-multa'] },
                        // { label: 'Auditoria', icon: 'pi pi-fw pi-info-circle', routerLink: ['/home/auditoria'] },
                        { label: 'Motivos de multa', icon: 'pi pi-fw pi-book', routerLink: ['/home/motivos-multa'] },
                    ]
                }
            ];

            this.router.navigate(['/home/configuracion'])

                break;
            case 'ADMINISTRADOR':
                
            this.model = [
                {
                    label:'Administrador',
                    items:[
                        { label: 'Usuarios de sistema', icon: 'pi pi-fw pi-users', routerLink: ['/home/usuarios-sistema'] },
                    ]
                }
            ];

            this.router.navigate(['/home/usuarios-sistema'])

            break;

            case 'AUDITOR_WEB':
                
            this.model = [
                {
                    label:'Auditor Web',
                    items:[
                        { label: 'Reportes de auditoria', icon: 'pi pi-fw pi-users', routerLink: ['/home/auditorias'] },
                    ]
                }
            ];

            this.router.navigate(['/home/auditorias'])
            break;

            case 'AUDITOR':
                this.router.navigate([''])
                break;
            
            case 'AGENTE_TICKETS':
                this.router.navigate([''])
                break;

            case 'AGENTE_MULTAS':
                this.router.navigate([''])
                break;
        }
    }
}
