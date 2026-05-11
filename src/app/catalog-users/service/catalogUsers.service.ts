import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { JwtResponseModel } from "src/app/auth/models/jwtResponseModel";
import { JwtUsuarioModelLogin } from "src/app/auth/models/jwtUsuarioModelLogin";
import { API_URLS } from "src/app/auth/shared/models/apiURL";
import { environment } from "src/environments/environment";
import { SessionFacade } from "src/app/auth/service/session.facade";

interface Agente{
      nombre: string;
      email: string;
      password: string;
      telefono: string;
      direccion?: string;
      rol: string;
}

@Injectable({
      providedIn: 'root'
})
export class CatalogUsersService{

      private readonly http = inject(HttpClient);
      private readonly session = inject(SessionFacade);

      httpOptions = {
            headers: new HttpHeaders({
                  'Content-Type': 'application/json'
            })
      };

      postNuevoAgente(agente: Agente){
            return this.http.post<any>(environment.API_URL + API_URLS.REGISTRAR_AGENTE, agente,this.httpOptions);
      }

      getAgentes(){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_LISTADO_AGENTES, this.httpOptions);
      }

      getAgentesMultas(){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_LISTADO_AGENTES_MULTAS, this.httpOptions);
      }

      getSaldos(){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_SALDOS_AGENTES, this.httpOptions);
      }

      getHistorial(month: number, year: number){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_HISTORIAL + this.session.id +
                  `?mes=${month}&anio=${year}`, this.httpOptions);
      }

      getHistorialAgente(id: number){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_HISTORIAL_AGENTE + id, this.httpOptions);
      }

      deleteVenta(id: number){
            return this.http.put<any>(environment.API_URL + API_URLS.GET_SALDOS_AGENTES + '/' + id, {}, this.httpOptions);
      }

      borradoLogico(id: number){
            return this.http.delete<any>(environment.API_URL + API_URLS.BORRADO_LOGICO + id, this.httpOptions);
      }

      getById(id: number){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_USUARIO + id, this.httpOptions);
      }

      getSaldoAgenteById(id: number){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_SALDO + id, this.httpOptions);  
      }

      putUser(edit:any){
            return this.http.put<any>(environment.API_URL + API_URLS.EDIT_USER,edit, this.httpOptions);
      }

      getVendedores(){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_VENDEDORES, this.httpOptions);
      }

      getVendedor(id:number){
            return this.http.get<any>(environment.API_URL + API_URLS.GET_VENDEDORES + "/" + id, this.httpOptions);
      }

      postAutorizacion(autorizacion:JwtUsuarioModelLogin){
            return this.http.post<JwtResponseModel>(environment.API_URL+API_URLS.LOGEO,autorizacion, this.httpOptions) 
      }
}