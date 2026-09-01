import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { TeamService } from '../../../core/services/team';
import { Team } from '../../../core/models/team';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner';

/**
 * Componente para mostrar el detalle de un equipo
 * Features:
 * - Carga de equipo por ID desde la ruta
 * - Muestra información completa del equipo
 * - Navegación de regreso al listado
 */
@Component({
  selector: 'app-team-detail',
  standalone: true,
  imports: [RouterLink, DatePipe, LoadingSpinnerComponent],
  templateUrl: './team-detail.html',
  styleUrl: './team-detail.scss'
})
export class TeamDetailComponent implements OnInit {
  /** Equipo cargado desde el API */
  team: Team | null = null;

  /** Indica si se están cargando los datos */
  loading = false;

  /** Mensaje de error si ocurre algún problema */
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private teamService: TeamService
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadTeam(id);
    } else {
      this.error = 'No team ID provided';
    }
  }

  /**
   * Carga el equipo por su ID
   * @param id - GUID del equipo
   */
  loadTeam(id: string): void {
    this.loading = true;
    this.error = null;

    this.teamService.getTeamById(id).subscribe({
      next: (data) => {
        this.team = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Team not found or error loading data.';
        this.loading = false;
        console.error('Error loading team:', err);
      }
    });
  }
}