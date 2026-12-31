import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/auth/services/auth.service';
import { UserRole } from '../../../core/auth/models/user-role';
import { Observable } from 'rxjs';

/**
 * Barra de navegación principal de la aplicación
 * Standalone component con routing
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class NavbarComponent implements OnInit {
  /** Título de la aplicación */
  title = 'Sports Management';
  
  /** Observable del estado de autenticación */
  isAuthenticated$!: Observable<boolean>;

  /** Rol de usuario para verificar permisos */
  UserRole = UserRole;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.isAuthenticated$ = this.authService.isAuthenticated$;
  }

  /**
   * Obtiene el usuario actual
   */
  getCurrentUser() {
    return this.authService.getCurrentUser();
  }

  /**
   * Verifica si el usuario actual es Admin
   */
  isAdmin(): boolean {
    const user = this.authService.getCurrentUser();
    return user?.roles?.includes(UserRole.Admin) ?? false;
  }

  /**
   * Realiza logout
   */
  logout(): void {
    this.authService.logout();
  }
}