import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn } from '@angular/router';
import { ApiService } from '../_service/api.service';

export const AuthGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const api = inject(ApiService);
  return !!api.user.getValue();
};
