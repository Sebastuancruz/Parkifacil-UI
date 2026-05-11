import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Router } from "@angular/router";
import { Observable, catchError, throwError } from "rxjs";
import { SessionFacade } from "./session.facade";


@Injectable({
      providedIn: 'root'
    })
    export class ErrorInterceptorService implements HttpInterceptor{

          private readonly router = inject(Router);
          private readonly session = inject(SessionFacade);
          private handling401 = false;
    
      constructor() { }
      
      intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        return next.handle(req).pipe(
          catchError(error => {
                const isUnauthorized = error instanceof HttpErrorResponse && error.status === 401;
                const isLoginEndpoint = req.url.includes('/auth/login');

                if (isUnauthorized && !isLoginEndpoint) {
                  if (!this.handling401) {
                    this.handling401 = true;
                    this.session.clearSession();
                    void this.router.navigate(['']).finally(() => {
                      this.handling401 = false;
                    });
                  }
                  return throwError(() => error);
                }

                console.error(error);
            return throwError(()=>error);
          })
        )
      }
    }