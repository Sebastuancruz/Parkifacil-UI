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

  interface ParametrosTicket{
    municipio: string;
    eslogan: string;
    letrero: string;
  }

  interface ParametrosMulta{
    fundamento: string;
    footerMulta: string;
    costoMulta: number;
  }

  interface Parquimetro{
    id: number,
    ubicacion:string,
    alias: string,
    calle1: string,
    calle2: string,
    referencia: string,
    zona?: Zona,
    zonaId?: number,
    status: boolean;
  }

  interface Zona {
    id: number,
    nombre: string,
    descripcion?: string,
    status?: boolean;
  }

  type PartialParquimetro = Partial<Parquimetro>;
  type PartialZona = Partial<Zona>;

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

  getUsuariosSistema(){
    return this.http.get<any>(environment.API_URL + API_URLS.GET_USUARIOS_SISTEMA, this.httpOptions);
  }

  getCostosSistema(){
    return this.http.get<any>(environment.API_URL + API_URLS.GET_COSTOS_SISTEMA, this.httpOptions);
  }

  getParametros(){
    return this.http.get<any>(environment.API_URL + API_URLS.GET_PARAMETROS_TICKET_MULTA, this.httpOptions);
  }

  getParametrosTicket(){
    return this.http.get<any>(environment.API_URL + API_URLS.GET_PARAMETROS_TICKET, this.httpOptions);
  }

  getParametrosMulta(){
    return this.http.get<any>(environment.API_URL + API_URLS.GET_PARAMETROS_MULTA, this.httpOptions);
  }

  updateCostos(datos: Costos){
    return this.http.post<any>(environment.API_URL + API_URLS.UPDATE_COSTOS,datos,this.httpOptions);
  }

  updateParametrosTicket(datos: ParametrosTicket){
    return this.http.post<any>(environment.API_URL + API_URLS.UPDATE_PARAMETROS_TICKET,datos,this.httpOptions);
  }

  updateParametrosMulta(datos: ParametrosMulta){
    return this.http.post<any>(environment.API_URL + API_URLS.UPDATE_PARAMETROS_MULTA,datos,this.httpOptions);
  }

  getMotivosMulta(){
    return this.http.get<any>(environment.API_URL + API_URLS.GET_MOTIVOS_MULTA, this.httpOptions);
  }

  getUsuario(id: number){
    return this.http.get<any>(environment.API_URL + API_URLS.GET_USUARIO + id, this.httpOptions);
  }

  postMotivoMulta(motivo:any){
    return this.http.post<any>(environment.API_URL + API_URLS.POST_MOTIVOS_MULTA,motivo,this.httpOptions);
  }

  putMotivoMulta(id: number, motivo:any){
    return this.http.put<any>(environment.API_URL + API_URLS.PUT_MOTIVOS_MULTA + id,motivo,this.httpOptions);
  }

  deleteMotivoMulta(id: number){
    return this.http.delete<any>(environment.API_URL + API_URLS.DELETE_MOTIVOS_MULTA + id,this.httpOptions);
  }

  postModifiedFields(modifiedFields:any[]){
    return this.http.post<any>(environment.API_URL + API_URLS.GET_BITACORA_PARAMETROS,modifiedFields,this.httpOptions);
  }

  getParametrosConfiguracion(){
    return this.http.get<any>(environment.API_URL + API_URLS.GET_PARAMETROS_CONFIGURACION, this.httpOptions);
  }

  updateParametrosConfiguracion(datos: any){
    return this.http.post<any>(environment.API_URL + API_URLS.UPDATE_PARAMETROS_CONFIGURACION,datos,this.httpOptions);
  }

  getParquimetrosActivos(){
    return this.http.get<Parquimetro[]>(environment.API_URL + API_URLS.PARQUIMETROS_CATALOGO, this.httpOptions);
  }

  registerParquimetro(parquimetro: PartialParquimetro){
    return this.http.post<any>(environment.API_URL + API_URLS.PARQUIMETROS_CATALOGO,parquimetro,this.httpOptions);
  }

  editParquimetro(parquimetro: PartialParquimetro){
    return this.http.put<any>(environment.API_URL + API_URLS.PARQUIMETROS_CATALOGO + "/actualizar" ,parquimetro,this.httpOptions);
  }

  removeParquimetro(id: number){
    return this.http.put<any>(environment.API_URL + API_URLS.PARQUIMETROS_CATALOGO + "/eliminar/" + id,{},this.httpOptions);
  }

  getZonasActivas(){
    return this.http.get<Zona[]>(environment.API_URL + API_URLS.ZONAS_CATALOGO, this.httpOptions);
  }

  registerZona(zona: PartialZona){
    return this.http.post<any>(environment.API_URL + API_URLS.ZONAS_CATALOGO, zona, this.httpOptions);
  }

  editZona(zona: PartialZona){
    return this.http.put<any>(environment.API_URL + API_URLS.ZONAS_CATALOGO + "/actualizar", zona, this.httpOptions);
  }

  removeZona(id: number){
    return this.http.put<any>(environment.API_URL + API_URLS.ZONAS_CATALOGO + "/eliminar/" + id, {}, this.httpOptions);
  }
}
