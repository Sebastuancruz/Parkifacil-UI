import { HttpClient, HttpErrorResponse, HttpHeaders } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { BehaviorSubject, Observable, catchError, map, tap, throwError } from "rxjs";
import { environment } from "src/environments/environment";
import { JwtUsuarioModelLogin } from "../models/jwtUsuarioModelLogin";
import { API_URLS } from "../shared/models/apiURL";
import { JwtResponseModel } from "../models/jwtResponseModel";
import { Router } from "@angular/router";
import { SessionFacade } from "./session.facade";


@Injectable({
      providedIn: 'root'
})
export class AuthService{

      private readonly http = inject(HttpClient);
      private readonly router = inject(Router);
      private readonly session = inject(SessionFacade);

      private readonly httpOptions = {
            headers: new HttpHeaders({
                  'Content-Type': 'application/json'
            })
      };

      currentUserLoginOn = new BehaviorSubject<boolean>(false);
      currentUserData = new BehaviorSubject<string>('');

      constructor() {
            this.currentUserLoginOn.next(this.session.isLoggedIn);
            this.currentUserData.next(this.session.token);
      }

      login(credentials:JwtUsuarioModelLogin):Observable<any>{
            return this.http.post<JwtResponseModel>(environment.API_URL+API_URLS.LOGEO,credentials, this.httpOptions).pipe(
            tap( (userData) => {
                  this.session.setSession({
                        token:  userData.token,
                        nombre: userData.nombre,
                        rol:    userData.rol,
                        id:     userData.id,
                  });
                  this.currentUserData.next(userData.token);
                  this.currentUserLoginOn.next(true);
            }),
            map((userData)=> userData.token),
            catchError(this.handleError)
            );
      }

      logout():void{
            this.session.clearSession();
            this.currentUserLoginOn.next(false);
            void this.router.navigate(['']);
      }

      cambiarContraseña(id:string,password:any){
            return this.http.post<any>(environment.API_URL + API_URLS.POST_RESET_PASSWORD + id,password,this.httpOptions);
      }


      private handleError(error: HttpErrorResponse) {
            let errorMessage = 'Algo falló. Por favor, intente nuevamente.';

            if (error.status === 0) {
                  console.error('Se ha producido un error de red o del cliente:', error.error);
                  errorMessage = 'No se pudo conectar con el servidor. Verifique su conexión a internet.';
            } else if (error.status >= 400 && error.status < 500) {
                  console.error(`Error del cliente (${error.status}):`, error.error);
                  errorMessage = error.error?.message || 'Solicitud inválida. Por favor, revise los datos enviados.';
            } else if (error.status >= 500) {
                  console.error(`Error del servidor (${error.status}):`, error.error);
                  errorMessage = 'El servidor no puede procesar su solicitud en este momento. Inténtelo más tarde.';
            } else if(error.status == 200){
                  console.error('Error del servidor:', error.error);
                  errorMessage = error.error?.message || 'Error inesperado. Por favor, intente nuevamente.';
            } else {
                  console.error('Error inesperado:', error.error);
            }
            return throwError(() => new Error(errorMessage));
      }

      get userData():Observable<String>{
            return this.currentUserData.asObservable();
      }

      get userLoginOn(): Observable<boolean>{
            return this.currentUserLoginOn.asObservable();
      }

      get userToken():String{
            return this.currentUserData.value;
      }

}