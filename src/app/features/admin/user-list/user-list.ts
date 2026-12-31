import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { UserDto, UpdateUserRequest } from '../../../core/auth/models/auth';
import { UserManagementService } from '../../../core/auth/services/user-management.service';
import { UserRole, getRoleLabel } from '../../../core/auth/models/user-role';
import { AuthService } from '../../../core/auth/services/auth.service';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './user-list.html',
  styleUrls: ['./user-list.scss']
})
export class UserListComponent implements OnInit {
  users: UserDto[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  currentUserId: string | undefined;

  // Para edición inline
  editingUserId: string | null = null;
  editingRole: string = '';

  constructor(
    private userManagementService: UserManagementService,
    private authService: AuthService,
    private router: Router
  ) {
    this.currentUserId = this.authService.getCurrentUser()?.id;
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  /**
   * Carga la lista de usuarios
   */
  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.userManagementService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Error al cargar usuarios';
      }
    });
  }

  /**
   * Obtiene la etiqueta legible del rol
   */
  getRoleLabel(role: string): string {
    return getRoleLabel(role as UserRole);
  }

  /**
   * Inicia la edición del rol de un usuario
   */
  startEditRole(user: UserDto): void {
    this.editingUserId = user.id;
    this.editingRole = user.roles?.[0] || '';
  }

  /**
   * Cancela la edición del rol
   */
  cancelEditRole(): void {
    this.editingUserId = null;
    this.editingRole = '';
  }

  /**
   * Guarda el cambio de rol
   */
  saveRoleChange(user: UserDto): void {
    if (!this.editingRole || this.editingRole === user.roles?.[0]) {
      this.cancelEditRole();
      return;
    }

    const request: UpdateUserRequest = {
      firstName: user.firstName,
      lastName: user.lastName,
      newRole: this.editingRole as UserRole
    };

    this.userManagementService.updateUser(user.id, request).subscribe({
      next: () => {
        this.successMessage = 'Rol actualizado correctamente';
        this.loadUsers();
        this.cancelEditRole();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Error al actualizar el rol';
      }
    });
  }

  /**
   * Elimina un usuario
   */
  deleteUser(userId: string): void {
    if (!confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
      return;
    }

    this.userManagementService.deleteUser(userId).subscribe({
      next: () => {
        this.successMessage = 'Usuario eliminado correctamente';
        this.loadUsers();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Error al eliminar el usuario';
      }
    });
  }

  /**
   * Navega al formulario de crear usuario
   */
  navigateToCreate(): void {
    this.router.navigate(['/admin/users/create']);
  }

  /**
   * Obtiene todos los roles disponibles
   */
  getAvailableRoles(): UserRole[] {
    return Object.values(UserRole);
  }

  /**
   * Verifica si un usuario está activo
   */
  isUserActive(user: UserDto): boolean {
    return user.isActive ?? true;
  }

  /**
   * Obtiene la clase CSS para el estado del usuario
   */
  getUserStatusClass(user: UserDto): string {
    return this.isUserActive(user) ? 'active' : 'inactive';
  }
}
