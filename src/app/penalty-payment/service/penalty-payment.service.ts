import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { catchError, of } from "rxjs";
import { API_URLS } from "src/app/auth/shared/models/apiURL";
import { environment } from "src/environments/environment";

@Injectable({
      providedIn: 'root'
})
export class PaymentService {
      constructor(private http: HttpClient) { 

      }

      httpOptions = {
            headers: new HttpHeaders({
                  'Content-Type': 'application/json'
            })
      };

      getMultasTotal(month:number, year:number){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_MULTAS_TOTAL +
                  `?mes=${month}&anio=${year}`, this.httpOptions);
      }

      pagarMulta(id: number, folio:string = "NA", paymentDate: Date = new Date(), descuento: number = 0){
            const formattedDate = paymentDate.toISOString().split('T')[0];
            return this.http.put<any>(environment.API_URL+API_URLS.PUT_PAGAR_MULTA+id+"/"+folio+"/"+formattedDate+"/"+"MUNICIPIO"+"/"+descuento,{},this.httpOptions);
      }


      condonarMulta(id: number, folio:string = "NA"){
            return this.http.put<any>(environment.API_URL+API_URLS.PUT_CONDONAR_MULTA+id,{},this.httpOptions);
      }

      postBitacoraMulta(bitacora:any){
            return this.http.post<any>(environment.API_URL+API_URLS.POST_BITACORA_MULTAS,bitacora,this.httpOptions);
      }

      getImagenesMulta(id:number){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_IMG_MULTA + id, this.httpOptions);
      }

      getAgentesMulta(){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_LISTADO_AGENTES_MULTAS, this.httpOptions);
      }

      getMultasPagadasPorRango(fechaInicio: string, fechaFin: string){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_MULTAS_PAGADAS_RANGO +
                  `?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`, this.httpOptions);
      }

      getParametrosDescuentoSubsidio(){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_PARAMETROS_DESCUENTO_SUBSIDIO, this.httpOptions).pipe(
                  catchError(() => of([]))
            );
      }
}