import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatchService } from '../../../core/services/match';
import { Match } from '../../../core/models/match';
import { MatchStatus } from '../../../core/models/enums';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-match-list',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent],
  templateUrl: './match-list.html',
  styleUrl: './match-list.scss'
})
export class MatchListComponent implements OnInit {
  private matchService = inject(MatchService);

  matches: Match[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.loadMatches();
  }

  loadMatches(): void {
    this.loading = true;
    this.matchService.getAllMatches().subscribe({
      next: (data) => {
        this.matches = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar partidos';
        this.loading = false;
        console.error(err);
      }
    });
  }



getStatusClass(status: string): string {
  switch (status.toLowerCase()) {
    case 'scheduled':
      return 'scheduled';
    case 'inprogress':
      return 'in-progress';
    case 'finished':
      return 'finished';
    case 'postponed':
      return 'postponed';
    case 'cancelled':
      return 'cancelled';
    case 'suspended':
      return 'suspended';
    default:
      return '';
  }
}

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}