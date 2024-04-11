import { TicketSalesComponent } from './ticket-sales/components/ticket-sales/ticket-sales.component';
import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { LoginComponent } from './auth/components/login/login.component';
import { SignInComponent } from './auth/components/sign-in/sign-in.component';
import { AppLayoutComponent } from './layout/app.layout.component';
import { TicketUsersComponent } from './catalog-users/components/ticket-users/ticket-users.component';
import { AgentUsersComponent } from './catalog-users/components/agent-users/agent-users.component';
import { ConfigurationComponent } from './system/components/configuration/configuration.component';
import { SystemUsersComponent } from './system/components/system-users/system-users.component';
import { CitizenPaymentComponent } from './system/components/citizen-payment/citizen-payment.component';
import { AuditComponent } from './system/components/audit/audit.component';
import { PenaltyPaymentComponent } from './penalty-payment/components/penalty-payment/penalty-payment.component';


@NgModule({
    imports: [
        RouterModule.forRoot([
            {
                path:'', component: LoginComponent,
            },
            {
                path:'sign-in', component: SignInComponent
            },
            {
                path: 'home', component: AppLayoutComponent,
                children:[
                    { path:'usuarios-ticket', component:TicketUsersComponent},
                    { path:'agentes', component:AgentUsersComponent},
                    { path:'venta-ticket', component:TicketSalesComponent},
                    { path:'configuracion', component: ConfigurationComponent},
                    { path:'usuarios-sistema', component: SystemUsersComponent},
                    { path:'costo-hora', component:CitizenPaymentComponent},
                    { path:'auditoria', component: AuditComponent},
                    { path:'cobro-multas', component:PenaltyPaymentComponent}
                ]
            }
                // path: '', component: AppLayoutComponent,
                // children: [
                //     { path: '', loadChildren: () => import('./demo/components/dashboard/dashboard.module').then(m => m.DashboardModule) },
                //     { path: 'uikit', loadChildren: () => import('./demo/components/uikit/uikit.module').then(m => m.UIkitModule) },
                //     { path: 'utilities', loadChildren: () => import('./demo/components/utilities/utilities.module').then(m => m.UtilitiesModule) },
                //     { path: 'documentation', loadChildren: () => import('./demo/components/documentation/documentation.module').then(m => m.DocumentationModule) },
                //     { path: 'blocks', loadChildren: () => import('./demo/components/primeblocks/primeblocks.module').then(m => m.PrimeBlocksModule) },
                //     { path: 'pages', loadChildren: () => import('./demo/components/pages/pages.module').then(m => m.PagesModule) }
                // ]
            
        ], { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled', onSameUrlNavigation: 'reload' })
    ],
    exports: [RouterModule]
})
export class AppRoutingModule {
}
