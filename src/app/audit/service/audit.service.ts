import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URLS } from 'src/app/auth/shared/models/apiURL';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuditService {

  private readonly http = inject(HttpClient);

  getAuditoriasTotal(month: number, year: number) {
    return this.http.get<any>(environment.API_URL + API_URLS.GET_AUDITORIAS + `?mes=${month}&anio=${year}`);
  }

  getIncidencias(id: number) {
    return this.http.get<any>(environment.API_URL + API_URLS.GET_AUDITORIAS + '/incidencias/' + id);
  }

  getBitacoraParametros(month: number, year: number) {
    return this.http.get<any>(environment.API_URL + API_URLS.GET_BITACORA_PARAMETROS + `?mes=${month}&anio=${year}`);
  }

  getTicketsByAuditoria(id: number) {
    return this.http.get<any>(environment.API_URL + API_URLS.GET_AUDITORIAS + '/tickets/' + id);
  }

  getBitacoraVentasSaldo(month: number, year: number) {
    return this.http.get<any>(environment.API_URL + API_URLS.GET_BITACORA_VENTAS + `?mes=${month}&anio=${year}`);
  }

  getBitacoraMultas(month: number, year: number) {
    return this.http.get<any>(environment.API_URL + API_URLS.GET_BITACORA_MULTAS + `?mes=${month}&anio=${year}`);
  }

  getBitacoraVendedores(month: number, year: number) {
    return this.http.get<any>(environment.API_URL + API_URLS.GET_BITACORA_VENDEDORES + `?mes=${month}&anio=${year}`);
  }

}
