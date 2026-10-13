import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Player, CreatePlayerRequest } from '../models/player';

/**
 * Servicio para gestionar jugadores
 * Consume el endpoint /api/players del backend
 */
@Injectable({
  providedIn: 'root'
})
export class PlayerService {
  /** URL base del API de jugadores */
  private readonly apiUrl = 'http://localhost:5200/api/players';

  constructor(private http: HttpClient) { }

  /**
   * Obtiene todos los jugadores
   * 
   * @returns Observable con array de jugadores
   */
  getAllPlayers(): Observable<Player[]> {
	return this.http.get<Player[]>(this.apiUrl)
	  .pipe(
		catchError(this.handleError)
	  );
  }

  /**
   * Crea un nuevo jugador
   * 
   * @param player - Datos del jugador a crear
   * @returns Observable con el ID del jugador creado (GUID)
   */
  createPlayer(player: CreatePlayerRequest): Observable<string> {
	return this.http.post<string>(this.apiUrl, player)
	  .pipe(
		catchError(this.handleError)
	  );
  }

  /**
 * Obtiene un jugador por su ID
 */
getPlayerById(id: string): Observable<Player> {
  return this.http.get<Player>(`${this.apiUrl}/${id}`)
    .pipe(
      catchError(this.handleError)
    );
}

/**
 * Actualiza un jugador existente
 */
updatePlayer(id: string, player: CreatePlayerRequest): Observable<void> {
  return this.http.put<void>(`${this.apiUrl}/${id}`, player)
    .pipe(
      catchError(this.handleError)
    );
}

/**
 * Elimina un jugador (borrado lógico)
 */
deletePlayer(id: string): Observable<void> {
  return this.http.delete<void>(`${this.apiUrl}/${id}`)
    .pipe(
      catchError(this.handleError)
    );
}


  /**
   * Manejo centralizado de errores HTTP
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
	let errorMessage = 'An error occurred';

	if (error.error instanceof ErrorEvent) {
	  errorMessage = `Client Error: ${error.error.message}`;
	} else {
	  errorMessage = `Server Error: ${error.status} - ${error.message}`;
	}

	console.error('PlayerService Error:', errorMessage);
	return throwError(() => new Error(errorMessage));
  }

  uploadFile(file: File, folder: string = 'player-photos'): Observable<{ success: boolean; fileUrl: string }> {
  const formData = new FormData();
  formData.append('file', file);

  return this.http.post<{ success: boolean; fileUrl: string }>(
    `http://localhost:5200/api/files/upload?folder=${folder}`,
    formData
  ).pipe(
    map(response => ({
      ...response,
      fileUrl: `http://localhost:5200${response.fileUrl}`
    })),
    catchError((error) => {
      console.error('Error uploading file:', error);
      return throwError(() => new Error('Error uploading file'));
    })
  );
}
}