import { Injectable } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuardService {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    if (this.authService.isAuthenticated()) {
      return true;
    }

    // Si no está autenticado, redirigir a login
    this.router.navigate(['/auth/login'], {
      queryParams: { returnUrl: state.url }
    });
    return false;
  }
}

/**
 * Función guard compatible con Angular 20
 * Uso: { path: 'protected', component: ProtectedComponent, canActivate: [authGuard] }
 */
export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const authGuardService = new AuthGuardService(
    new AuthService(null as any), // This is a workaround, mejor usar inyección
    new Router()
  );
  return authGuardService.canActivate(route, state);
};

/**
 * Guard mejorado usando inyección de dependencias
 */
export function createAuthGuard(authService: AuthService, router: Router): CanActivateFn {
  return (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
    if (authService.isAuthenticated()) {
      return true;
    }

    router.navigate(['/auth/login'], {
      queryParams: { returnUrl: state.url }
    });
    return false;
  };
}
