import { Observable, throwError } from 'rxjs';
import { HttpHeaders } from '@angular/common/http';
import {environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import {  timer } from 'rxjs';
import {  catchError, delayWhen, retry, scan } from 'rxjs/operators';
import { IManagerService } from './iManagerServic';
import { ManagerToastService } from './managerToastService';

export abstract class AbstractManagerService{
   
    protected readonly API_URL:string;

    private iservice: IManagerService;

    private toastService : ManagerToastService;
//Aqui modifique
    public http: HttpClient;

    constructor(http: HttpClient){
       //this.toastService = toast;
       this.API_URL = environment.API_URL;
      // this.API_URL = 'http://localhost:8080';
       this.http = http;
    }

    /**
     * Agregamos la interfaz que maneja los errores perzonalizados
     * @param iservice
     */
    protected putInterfaceManager(iservice : IManagerService){
      this.iservice = iservice;
    }

    /**
     * Obtiene el header JSON para enviar a través de una petición HTTP
     */
    protected get getJsonHeaders(){
      return {
        headers:  new HttpHeaders({
          'Content-Type': 'application/json'
      
        })
      }
    }

    protected get getJsonHeadersWithToken(){
      // console.log("Entro a JSON Headers");
      return {
        headers:  new HttpHeaders({
          'Content-Type': 'application/json', 
          'Authorization': 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJwYXNzLFJPVkc3OTEyMTg5SzcsNjIyNTNBMjBEQkVERDM2REY3M0VFMDQ0QzhFQzZDMkIiLCJpYXQiOjE2MDM5OTM3OTYsImV4cCI6MTYwNDA4MDE5Nn0.HEsm7NK7Cbc-AdvQKi2zYtsLnl859hdzBkxZ0yr0wNQz3qW-7Xwk_eMI5LJbvXwI1W7DIsqRdsYSVzTk5Op5Qg'
      
        })
      }
    }

    /**
     * Obtiene la estructura JSON de un modelo
     */
    protected getJson(modelo : any){
      return JSON.stringify(modelo);
    }

    /**
     * 
     * @param url      URL del Api (ejemplo: dns.xx.xx:8080/usuarios)
     * @param modelo   Modelo que se enviara
     * @param header   json, text, multipart (etc)
     */
    //Modifique acá catchError(err=> this.handleErrorMaster(err)
    protected post<T>(url:string, modelo: any, header: any): Observable<any>{
      return this.http.post<T>( url, modelo, header );
        
        /*pipe(
            retryWhen (err => err.pipe(
                scan(retryCount => {
                    if(retryCount > 3) this.handleErrorMaster(err);
                    else{
                        retryCount ++;
                        return retryCount;
                    }
                },0), 
                delayWhen(() => timer(5000))
            ))
        );*/
    }
//catchError(err=> this.handleErrorMaster(err)
    protected put<T>(url: string, modelo:any, header:any): Observable<any>{
      return this.http.put<T>(url, modelo, header).pipe(retry(3))
    }

    protected get<T>(url:string, header:any):Observable<any>{
      return this.http.get<T>(url, header); 
    }
  //,catchError(err=> this.handleErrorMaster(err)
    protected delete<T>(url:string, header:any):Observable<any>{
      return this.http.delete<T>(url, header).pipe(retry(3))
    }

    protected handleErrorMaster(error) {
      let errorMessage = '';
      console.error("ERROR >" + error);
  
      if (error.status == 0) {
          errorMessage = 'No hay conexión con el servidor';
          this.toastService.errorMsg(errorMessage);
      }
  
      if (this.iservice == null) {
          // Explicitly return an error or a default value // Or some other appropriate error message
      } else {
          this.iservice.handleError(error);
      }
  }

} 