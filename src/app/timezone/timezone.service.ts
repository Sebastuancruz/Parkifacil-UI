import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { API_URLS } from '../auth/shared/models/apiURL';

interface TimezoneResponse {
      timeZone: string;
}

interface TimezoneUpdateResponse {
      message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TimezoneService {
      private readonly http = inject(HttpClient);

  httpOptions = {
        headers: new HttpHeaders({
              'Content-Type': 'application/json'
        })
  };

getTimeZone(){
      return this.http.get<TimezoneResponse>(environment.API_URL + API_URLS.GET_TIMEZONE, this.httpOptions);
}

setTimeZone(timezone: string): Observable<TimezoneUpdateResponse>{
        const params = new HttpParams()
      .set('timeZoneId', timezone);

        return this.http.post<TimezoneUpdateResponse>(environment.API_URL + API_URLS.SET_TIMEZONE + "?"+params, {}, this.httpOptions);
}

}
