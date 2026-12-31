import { Injectable } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user-role';

/**
 * Guard para rutas administrativas
 * Verifica que el usuario tenga rol de Admin
 */
export const adminGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const currentUser = authService.getCurrentUser();

  // Verificar que está autenticado
  if (!authService.isAuthenticated() || !currentUser) {
    router.navigate(['/auth/login'], {
      queryParams: { returnUrl: state.url }
    });
    return false;
  }

  // Verificar que tiene rol Admin
  if (!currentUser.roles?.includes(UserRole.Admin)) {
    router.navigate(['/']);
    return false;
  }

  return true;
};
