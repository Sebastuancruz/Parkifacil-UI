import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { API_URLS } from 'src/app/auth/shared/models/apiURL';
import { environment } from 'src/environments/environment';

interface Costos{
  costoAuto: number
  costoMoto : number
  hora_fin: string
  hora_inicio: string
  paqueteDesde: number
  paqueteHasta: number
  intervalo:number
  porcentajeGanancia: number
  ticketMaximo: number
  valorHacendario: number
  }

  interface Parametros{
    municipio: string;
    eslogan: string;
    letrero: string;
    fundamento: string;
    footerMulta: string;
    costoMulta: number;
  }

@Injectable({
  providedIn: 'root'
})
export class SystemService {

  constructor(private http: HttpClient) { 

  }

  httpOptions = {
        headers: new HttpHeaders({
              'Content-Type': 'application/json'
        })
  };

  public getToken(){
        return sessionStorage.getItem("token");
  }

  getUsuariosSistema(){
    this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
    return this.http.get<any>(environment.API_URL + API_URLS.GET_USUARIOS_SISTEMA, this.httpOptions);
  }

  getCostosSistema(){
    this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
    return this.http.get<any>(environment.API_URL + API_URLS.GET_COSTOS_SISTEMA, this.httpOptions);
  }

  getParametros(){
    this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
    return this.http.get<any>(environment.API_URL + API_URLS.GET_PARAMETROS_TICKET_MULTA, this.httpOptions);
  }

  updateCostos(datos: Costos){
    this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
    return this.http.post<any>(environment.API_URL + API_URLS.UPDATE_COSTOS,datos,this.httpOptions);
  }

  updateParametros(datos: Parametros){
    this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
    return this.http.post<any>(environment.API_URL + API_URLS.UPDATE_PARAMETROS,datos,this.httpOptions);
  }

  getMotivosMulta(){
    this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
    return this.http.get<any>(environment.API_URL + API_URLS.GET_MOTIVOS_MULTA, this.httpOptions);
  }

  postMotivoMulta(motivo:any){
    this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
    return this.http.post<any>(environment.API_URL + API_URLS.POST_MOTIVOS_MULTA,motivo,this.httpOptions);
  }
}
