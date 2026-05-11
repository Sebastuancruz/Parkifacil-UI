import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { SessionFacade } from "../auth/service/session.facade";

export const loginGuard = () => {
  const session = inject(SessionFacade);
  if (session.isLoggedIn) {
    return true;
  }
  void inject(Router).navigate(['']);
  return false;
};