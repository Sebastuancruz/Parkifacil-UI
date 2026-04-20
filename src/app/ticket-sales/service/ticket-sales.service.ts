import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { API_URLS } from "src/app/auth/shared/models/apiURL";
import { environment } from "src/environments/environment";

export interface Parquimetro{
      id?: number,
      ubicacion:string,
      alias: string,
      status?: boolean;
}

export interface Corte{
      id?: number,
      fecha_inicio: any,
      fecha_fin: any,
      fecha_corte: any,
      hora_corte: string,
      corte:number
      parquimetro: Parquimetro,
      status?: boolean
      total: number
      totalTickets: number
}

export interface Importe{
      corte: Corte,
      fecha: any,
      id: number,
      importe: number,
      status: boolean,
      tickets: number
}

export interface Vendedor{
    id: number,
    nombre: string,
    email: string
}

export interface DetalleCorteVendedor {
    fecha: any,
    tickets: number,
    total: number
}

export interface CorteVendedor{
    id: number,
    vendedor: Vendedor,
    fecha_corte: any,
    hora_corte?: string,
    corte: number,
    tickets: number,
    total: number,
    detalles?: DetalleCorteVendedor[]
}

@Injectable({
      providedIn: 'root'
})
export class TicketSaleService{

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

      getAgentesTicket(){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.get<any>(environment.API_URL + API_URLS.GET_AGENTES_TICKET, this.httpOptions);
      }

      postVentaPaquete(venta){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.post<any>(environment.API_URL + API_URLS.POST_VENTA_PAQUETE, venta, this.httpOptions);
      }

      getPaquetesSaldo(){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.get<any>(environment.API_URL + API_URLS.GET_PAQUETES_SALDO, this.httpOptions);
      }

      getCostos(){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.get<any>(environment.API_URL + API_URLS.GET_COSTOS, this.httpOptions);
      }

      postBitacoraVentas(bitacora:any){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.post<any>(environment.API_URL + API_URLS.POST_BITACORA_VENTAS, bitacora, this.httpOptions);
      }

      getCortes(month:number, year:number){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.get<any>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/listar" + `?mes=${month}&anio=${year}`, this.httpOptions);
      }

      postCorte(corte:any){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.post<any>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/registrar", corte, this.httpOptions);
      }

      getImportesByCorte(id:number){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.get<Importe[]>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/importe/" + id, this.httpOptions);
      }

      postImporte(importe:any){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.post<any>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/importe", importe, this.httpOptions);
      }

      putDeleteImporte(id:number){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.put<any>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/importe/eliminar/" + id, this.httpOptions);
      }

      putDeleteCorte(id:number){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.put<any>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/eliminar/" + id, this.httpOptions);
      }

      putCerrarCorte(id:number){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.put<any>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/cerrar/" + id, this.httpOptions);
      }

      putCambiarStatusComision(id: number, status: boolean){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.put<any>(environment.API_URL + `ventas/status-comision/${id}/${status}`, this.httpOptions);
      }

      getCorteVendedores(month:number, year:number){
            this.httpOptions.headers = this.httpOptions.headers.set('Authorization',`Bearer ${this.getToken()}`);
            return this.http.get<any>(environment.API_URL + API_URLS.VENDEDORES_CORTE + `?mes=${month}&anio=${year}`, this.httpOptions);
      }

}