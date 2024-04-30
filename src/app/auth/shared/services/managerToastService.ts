import {MessageService} from 'primeng/api';
import { Injectable } from '@angular/core';
@Injectable({
    providedIn: 'root'
})
export class ManagerToastService{

    constructor(private  messageService: MessageService){
    }

    public advertenciaMsg(msg: string):void{
        this.messageService.add({severity:'warn', summary:'Advertencia', detail:msg});
    }

    public errorMsg(msg:string):void{
        this.messageService.add({severity:'error', summary:'Error', detail:msg});
    }

    public informacionMsg(msg:string):void{
        this.messageService.add({severity:'info', summary:'Información', detail:msg});
    }
}