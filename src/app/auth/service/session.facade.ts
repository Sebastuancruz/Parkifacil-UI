import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface SessionData {
  token: string;
  nombre: string;
  rol: string;
  id: string;
}

/**
 * SessionFacade
 *
 * Fuente única de verdad para el estado de sesión del usuario.
 * Reemplaza todos los accesos directos a sessionStorage dispersos en la app.
 *
 * Uso:
 *   const session = inject(SessionFacade);
 *   session.token     → string (síncrono)
 *   session.token$    → Observable<string>
 */
@Injectable({ providedIn: 'root' })
export class SessionFacade {

  private readonly _token$ = new BehaviorSubject<string>(sessionStorage.getItem('token') ?? '');
  private readonly _nombre$ = new BehaviorSubject<string>(sessionStorage.getItem('nombre') ?? '');
  private readonly _rol$ = new BehaviorSubject<string>(sessionStorage.getItem('rol') ?? '');
  private readonly _id$ = new BehaviorSubject<string>(sessionStorage.getItem('id') ?? '');

  // Observables para componentes reactivos
  readonly token$: Observable<string> = this._token$.asObservable();
  readonly nombre$: Observable<string> = this._nombre$.asObservable();
  readonly rol$: Observable<string> = this._rol$.asObservable();
  readonly id$: Observable<string> = this._id$.asObservable();

  // Getters síncronos para compatibilidad transitoria
  get token(): string  { return this._token$.value; }
  get nombre(): string { return this._nombre$.value; }
  get rol(): string    { return this._rol$.value; }
  get id(): string     { return this._id$.value; }
  get isLoggedIn(): boolean { return this._token$.value !== ''; }

  /** Llamado únicamente por AuthService.login() */
  setSession(data: SessionData): void {
    sessionStorage.setItem('token',  data.token);
    sessionStorage.setItem('nombre', data.nombre);
    sessionStorage.setItem('rol',    data.rol);
    sessionStorage.setItem('id',     data.id);
    this._token$.next(data.token);
    this._nombre$.next(data.nombre);
    this._rol$.next(data.rol);
    this._id$.next(data.id);
  }

  /** Llamado únicamente por AuthService.logout() */
  clearSession(): void {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('nombre');
    sessionStorage.removeItem('rol');
    sessionStorage.removeItem('id');
    this._token$.next('');
    this._nombre$.next('');
    this._rol$.next('');
    this._id$.next('');
  }
}
