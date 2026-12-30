import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, of } from 'rxjs';
import { User, AuthResponse, LoginRequest, RegisterRequest } from '../models/auth';

const STORAGE_KEY = 'auth_token';
const API_URL = '/api/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(!!this.getToken());

  public currentUser$ = this.currentUserSubject.asObservable();
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient) {
    this.initializeAuthState();
  }

  /**
   * Inicializa el estado de autenticación verificando si hay un token válido
   */
  private initializeAuthState(): void {
    const token = this.getToken();
    if (token) {
      this.isAuthenticatedSubject.next(true);
    }
  }

  /**
   * Realiza login con email y contraseña
   */
  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/login`, credentials)
      .pipe(
        tap(response => this.setAuthState(response)),
        catchError(error => {
          this.clearAuthState();
          throw error;
        })
      );
  }

  /**
   * Registra un nuevo usuario
   */
  register(data: RegisterRequest): Observable<AuthResponse> {
    // Remover confirmPassword antes de enviar al servidor
    const { confirmPassword, ...registerData } = data;
    
    return this.http.post<AuthResponse>(`${API_URL}/register`, registerData)
      .pipe(
        tap(response => this.setAuthState(response)),
        catchError(error => {
          this.clearAuthState();
          throw error;
        })
      );
  }

  /**
   * Realiza logout limpiando el token y estado
   */
  logout(): void {
    this.clearAuthState();
    // Opcionalmente, puedes llamar a un endpoint de logout en el servidor
    // this.http.post(`${API_URL}/logout`, {}).subscribe();
  }

  /**
   * Obtiene el token actual
   */
  getToken(): string | null {
    return localStorage.getItem(STORAGE_KEY);
  }

  /**
   * Obtiene el usuario actual
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Verifica si el usuario está autenticado
   */
  isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  /**
   * Establece el estado de autenticación después de login/register exitoso
   */
  private setAuthState(response: AuthResponse): void {
    localStorage.setItem(STORAGE_KEY, response.token);
    this.currentUserSubject.next(response.user);
    this.isAuthenticatedSubject.next(true);
  }

  /**
   * Limpia el estado de autenticación
   */
  private clearAuthState(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  /**
   * Recupera el usuario desde storage (usado en inicialización)
   */
  private getUserFromStorage(): User | null {
    // Aquí podrías implementar lógica para recuperar el usuario del localStorage
    // o del servidor usando el token guardado
    return null;
  }
}
