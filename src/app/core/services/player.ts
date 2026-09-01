import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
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
}