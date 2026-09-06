import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TeamService } from '../../../core/services/team';
import { Team } from '../../../core/models/team';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner';
import { DatePipe } from '@angular/common';


/**
 * Componente para listar todos los equipos
 * Features:
 * - Carga de equipos desde el API
 * - Vista de tarjetas con información básica
 * - Navegación a detalle y formulario de creación
 */
@Component({
  selector: 'app-team-list',
  standalone: true,
  imports: [RouterLink, LoadingSpinnerComponent, DatePipe],
  templateUrl: './team-list.html',
  styleUrl: './team-list.scss'
})
export class TeamListComponent implements OnInit {
  /** Lista de equipos cargados del API */
  teams: Team[] = [];

  /** Indica si se están cargando los datos */
  loading = false;

  /** Mensaje de error si ocurre algún problema */
  error: string | null = null;

  showOnlyActive = true;

  constructor(private teamService: TeamService) { }

  ngOnInit(): void {
    this.loadTeams();
  }

  /**
   * Carga todos los equipos desde el API
   */
  loadTeams(): void {
    this.loading = true;
    this.error = null;

    this.teamService.getAllTeams().subscribe({
      next: (data) => {
        this.teams = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error loading teams. Please try again.';
        this.loading = false;
        console.error('Error loading teams:', err);
      }
    });
  }

  /**
 * Elimina un equipo con confirmación
 */
deleteTeam(id: string, teamName: string): void {
  if (confirm(`¿Estás seguro de que deseas eliminar "${teamName}"?`)) {
    this.teamService.deleteTeam(id).subscribe({
      next: () => {
        this.teams = this.teams.filter(t => t.id !== id);
        this.error = null;
      },
      error: (err) => {
        this.error = 'Error al eliminar el equipo';
        console.error('Error deleting team:', err);
      }
    });
  }
}

/**
   * Retorna equipos filtrados según el estado activo
   */
  getFilteredTeams(): Team[] {
    return this.showOnlyActive 
      ? this.teams.filter(t => t.isActive)
      : this.teams;
  }

  /**
 * Maneja errores de carga de imágenes con fallback
 */
onImageError(event: any): void {
   console.log('Error loading image from:', event.target.src);
  event.target.src = '/assets/default-team.png';
  console.log('Fallback to:', event.target.src);
}

// En team-list.ts, agrega este método
getImageUrl(logoUrl: string): string {
  if (!logoUrl) return 'assets/default-team.png';
  return logoUrl;
}

}