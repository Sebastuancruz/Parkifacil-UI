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

  /**
   * Devuelve todas las imágenes de evidencia de una Incidencia en una
   * sola respuesta JSON con los binarios embebidos como Base64 inline.
   *
   * Replica el patrón legacy de multas (GET /multas/download/{id}) para
   * que el auditor web pueda alimentar un {@code <p-galleria>} con una
   * sola llamada HTTP, sin tener que descargar N binarios por imagen.
   *
   * Cada item de la lista trae: { id, contentType, image (Base64) }.
   *
   * Si la Incidencia no tiene imágenes, devuelve lista vacía.
   * Si no existe, devuelve 404.
   */
  getImagenesIncidencia(id: number) {
    return this.http.get<any>(
      environment.API_URL + API_URLS.GET_INCIDENCIA_IMAGENES_DOWNLOAD + id + '/imagenes/download'
    );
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
