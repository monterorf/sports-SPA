import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDto, CreateUserRequest, UpdateUserRequest } from '../models/auth';

/**
 * Servicio para gestionar usuarios
 * Proporciona operaciones CRUD y control de acceso basado en roles
 */
@Injectable({
  providedIn: 'root'
})
export class UserManagementService {
  private readonly apiUrl = '/api/users';

  constructor(private http: HttpClient) {}

  /**
   * Obtener lista de todos los usuarios
   * Requiere rol Admin o LeagueManager
   */
  getAllUsers(): Observable<UserDto[]> {
    return this.http.get<UserDto[]>(this.apiUrl);
  }

  /**
   * Obtener un usuario por ID
   */
  getUserById(id: string): Observable<UserDto> {
    return this.http.get<UserDto>(`${this.apiUrl}/${id}`);
  }

  /**
   * Crear un nuevo usuario
   * La autorización se valida según jerarquía de roles
   */
  createUser(request: CreateUserRequest): Observable<UserDto> {
    return this.http.post<UserDto>(this.apiUrl, request);
  }

  /**
   * Actualizar un usuario
   * Admin puede cambiar roles y datos
   * Propietario solo puede cambiar su nombre
   */
  updateUser(id: string, request: UpdateUserRequest): Observable<UserDto> {
    return this.http.put<UserDto>(`${this.apiUrl}/${id}`, request);
  }

  /**
   * Eliminar un usuario (soft delete)
   * Solo Admin puede eliminar usuarios
   */
  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
