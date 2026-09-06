import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Team, CreateTeamRequest } from '../models/team';

/**
 * Servicio para gestionar equipos deportivos
 * Consume el endpoint /api/teams del backend
 */
@Injectable({
  providedIn: 'root'
})
export class TeamService {
  /** URL base del API de equipos */
  private readonly apiUrl = 'http://localhost:5200/api/teams';

  constructor(private http: HttpClient) { }

  /**
   * Obtiene todos los equipos
   * 
   * @returns Observable con array de equipos
   * 
   * Ejemplo de uso:
   * ```
   * this.teamService.getAllTeams().subscribe({
   *   next: (teams) => console.log(teams),
   *   error: (err) => console.error(err)
   * });
   * ```
   */
  getAllTeams(): Observable<Team[]> {
	return this.http.get<Team[]>(this.apiUrl)
	  .pipe(
		catchError(this.handleError)
	  );
  }

  /**
   * Obtiene un equipo por su ID
   * 
   * @param id - GUID del equipo
   * @returns Observable con el equipo encontrado
   * 
   * Ejemplo de uso:
   * ```
   * this.teamService.getTeamById('guid').subscribe({
   *   next: (team) => console.log(team),
   *   error: (err) => console.error('Team not found')
   * });
   * ```
   */
  getTeamById(id: string): Observable<Team> {
	return this.http.get<Team>(`${this.apiUrl}/${id}`)
	  .pipe(
		catchError(this.handleError)
	  );
  }

  /**
   * Crea un nuevo equipo
   * 
   * @param team - Datos del equipo a crear
   * @returns Observable con el ID del equipo creado (GUID)
   * 
   * Ejemplo de uso:
   * ```
   * const newTeam: CreateTeamRequest = { ... };
   * this.teamService.createTeam(newTeam).subscribe({
   *   next: (teamId) => console.log('Created with ID:', teamId),
   *   error: (err) => console.error('Error creating team')
   * });
   * ```
   */
  createTeam(team: CreateTeamRequest): Observable<string> {
	return this.http.post<string>(this.apiUrl, team)
	  .pipe(
		catchError(this.handleError)
	  );
  }


  /**
   * Actualiza un equipo existente
   * 
   * @param id - GUID del equipo
   * @param team - Datos actualizados del equipo
   * @returns Observable vacío
   */
  updateTeam(id: string, team: CreateTeamRequest): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, team)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Elimina un equipo
   * 
   * @param id - GUID del equipo a eliminar
   * @returns Observable vacío
   */
  deleteTeam(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

uploadFile(file: File, folder: string = 'team-logos'): Observable<{ success: boolean; fileUrl: string }> {
  const formData = new FormData();
  formData.append('file', file);

  return this.http.post<{ success: boolean; fileUrl: string }>(
    `http://localhost:5200/api/files/upload?folder=${folder}`,
    formData
  ).pipe(
    map(response => ({
      ...response,
      fileUrl: `http://localhost:5200${response.fileUrl}` // ✅ Completa la URL
    })),
    catchError((error) => {
      console.error('Error uploading file:', error);
      return throwError(() => new Error('Error uploading file'));
    })
  );
}

  /**
   * Manejo centralizado de errores HTTP
   * 
   * @param error - Error de HTTP
   * @returns Observable que emite el error
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
	let errorMessage = 'An error occurred';

	if (error.error instanceof ErrorEvent) {
	  // Error del lado del cliente
	  errorMessage = `Client Error: ${error.error.message}`;
	} else {
	  // Error del lado del servidor
	  errorMessage = `Server Error: ${error.status} - ${error.message}`;
	}

	console.error('TeamService Error:', errorMessage);
	return throwError(() => new Error(errorMessage));
  }
}