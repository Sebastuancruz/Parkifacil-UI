import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";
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
      fecha_inicio: string | number | null,
      fecha_fin: string | number | null,
      fecha_corte: string | number | null,
      hora_corte: string,
      corte:number | string
      parquimetro: Parquimetro,
      status?: boolean
      total: number
      totalTickets: number
}

export interface Importe{
      corte: Corte | number,
      fecha: string | number | null,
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
      fecha: string | number | null,
    tickets: number,
    total: number
}

export interface CorteVendedor{
    id: number,
    vendedor: Vendedor,
      fecha_corte: string | number | null,
    hora_corte?: string,
    corte: number,
    tickets: number,
    total: number,
    detalles?: DetalleCorteVendedor[]
}

export interface CorteRegistroResponse {
      id: number;
      corte: number | string;
      parquimetro: Parquimetro;
}

@Injectable({
      providedIn: 'root'
})
export class TicketSaleService{
      private readonly http = inject(HttpClient);

      httpOptions = {
            headers: new HttpHeaders({
                  'Content-Type': 'application/json'
            })
      };

      getAgentesTicket(): Observable<unknown>{
            return this.http.get<unknown>(environment.API_URL + API_URLS.GET_AGENTES_TICKET, this.httpOptions);
      }

      postVentaPaquete(venta: Record<string, unknown>): Observable<unknown>{
            return this.http.post<unknown>(environment.API_URL + API_URLS.POST_VENTA_PAQUETE, venta, this.httpOptions);
      }

      getPaquetesSaldo(): Observable<number[]>{
            return this.http.get<number[]>(environment.API_URL + API_URLS.GET_PAQUETES_SALDO, this.httpOptions);
      }

      getCostos(): Observable<unknown>{
            return this.http.get<unknown>(environment.API_URL + API_URLS.GET_COSTOS, this.httpOptions);
      }

      postBitacoraVentas(bitacora: Record<string, unknown>): Observable<unknown>{
            return this.http.post<unknown>(environment.API_URL + API_URLS.POST_BITACORA_VENTAS, bitacora, this.httpOptions);
      }

      getCortes(month:number, year:number): Observable<Corte[]>{
            return this.http.get<Corte[]>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/listar" + `?mes=${month}&anio=${year}`, this.httpOptions);
      }

      postCorte(corte: Record<string, unknown>): Observable<CorteRegistroResponse>{
            return this.http.post<CorteRegistroResponse>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/registrar", corte, this.httpOptions);
      }

      getImportesByCorte(id:number){
            return this.http.get<Importe[]>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/importe/" + id, this.httpOptions);
      }

      postImporte(importe: Record<string, unknown>): Observable<unknown>{
            return this.http.post<unknown>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/importe", importe, this.httpOptions);
      }

      putDeleteImporte(id:number): Observable<unknown>{
            return this.http.put<unknown>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/importe/eliminar/" + id, {}, this.httpOptions);
      }

      putDeleteCorte(id:number): Observable<unknown>{
            return this.http.put<unknown>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/eliminar/" + id, {}, this.httpOptions);
      }

      putCerrarCorte(id:number): Observable<unknown>{
            return this.http.put<unknown>(environment.API_URL + API_URLS.PARQUIMETROS_CORTE + "/cerrar/" + id, {}, this.httpOptions);
      }

      putCambiarStatusComision(id: number, status: boolean): Observable<unknown>{
            return this.http.put<unknown>(environment.API_URL + `ventas/status-comision/${id}/${status}`, {}, this.httpOptions);
      }

      getCorteVendedores(month:number, year:number): Observable<CorteVendedor[]>{
            return this.http.get<CorteVendedor[]>(environment.API_URL + API_URLS.VENDEDORES_CORTE + `?mes=${month}&anio=${year}`, this.httpOptions);
      }

}