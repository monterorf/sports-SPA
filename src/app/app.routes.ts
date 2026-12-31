import { Routes, CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from './core/auth/services/auth.service';
import { adminGuard } from './core/auth/guards/admin.guard';

// Teams
import { TeamListComponent } from './features/teams/team-list/team-list';
import { TeamDetailComponent } from './features/teams/team-detail/team-detail';
import { TeamFormComponent } from './features/teams/team-form/team-form';

// Players
import { PlayerListComponent } from './features/players/player-list/player-list';
import { PlayerFormComponent } from './features/players/player-form/player-form';

// Matches
import { MatchListComponent } from './features/matches/match-list/match-list';

// Auth
import { LoginComponent } from './features/auth/login/login';
import { RegisterComponent } from './features/auth/register/register';

// Admin - User Management
import { UserListComponent } from './features/admin/user-list/user-list';
import { UserCreateComponent } from './features/admin/user-create/user-create';

/**
 * Guard para rutas protegidas que requieren autenticación
 */
export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Si no está autenticado, redirigir a login
  router.navigate(['/auth/login'], {
    queryParams: { returnUrl: state.url }
  });
  return false;
};

export const routes: Routes = [
  { path: '', redirectTo: '/teams', pathMatch: 'full' },

  // Auth routes (públicas)
  {
    path: 'auth',
    children: [
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },

  // Teams routes
  // GET /teams es público, POST/PUT/DELETE requieren autenticación
  { path: 'teams', component: TeamListComponent }, // Público
  { path: 'teams/new', component: TeamFormComponent, canActivate: [authGuard] }, // Protegido
  { path: 'teams/:id', component: TeamDetailComponent }, // Público
  { path: 'teams/edit/:id', component: TeamFormComponent, canActivate: [authGuard] }, // Protegido

  // Players routes (protegidas)
  { path: 'players', component: PlayerListComponent, canActivate: [authGuard] },
  { path: 'players/new', component: PlayerFormComponent, canActivate: [authGuard] },
  { path: 'players/:id', component: PlayerFormComponent, canActivate: [authGuard] },

  // Matches routes (protegidas)
  { path: 'matches', component: MatchListComponent, canActivate: [authGuard] },

  // Admin routes (protegidas con adminGuard - solo Admin)
  {
    path: 'admin',
    children: [
      {
        path: 'users',
        component: UserListComponent,
        canActivate: [adminGuard]
      },
      {
        path: 'users/create',
        component: UserCreateComponent,
        canActivate: [adminGuard]
      }
    ]
  },

  // Wildcard route
  { path: '**', redirectTo: '/teams' }
];