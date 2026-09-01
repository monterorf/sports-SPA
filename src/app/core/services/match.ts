import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Match } from '../models/match';

/**
 * Servicio para gestionar partidos
 * Consume el endpoint /api/matches del backend
 */
@Injectable({
  providedIn: 'root'
})
export class MatchService {
  /** URL base del API de partidos */
  private readonly apiUrl = 'http://localhost:5200/api/matches';

  constructor(private http: HttpClient) { }

  /**
   * Obtiene todos los partidos
   * 
   * @returns Observable con array de partidos
   */
  getAllMatches(): Observable<Match[]> {
	return this.http.get<Match[]>(this.apiUrl)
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

	console.error('MatchService Error:', errorMessage);
	return throwError(() => new Error(errorMessage));
  }
}