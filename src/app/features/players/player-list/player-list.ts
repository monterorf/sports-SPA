import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PlayerService } from '../../../core/services/player';
import { Player } from '../../../core/models/player';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-player-list',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingSpinnerComponent],
  templateUrl: './player-list.html',
  styleUrl: './player-list.scss'
})
export class PlayerListComponent implements OnInit {
  private playerService = inject(PlayerService);

  players: Player[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.loadPlayers();
  }

  loadPlayers(): void {
    this.loading = true;
    this.playerService.getAllPlayers().subscribe({
      next: (data) => {
        this.players = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar jugadores';
        this.loading = false;
        console.error(err);
      }
    });
  }

  calculateAge(dateOfBirth: string): number {
    const today = new Date();
    const birth = new Date(dateOfBirth);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }

  deletePlayer(id: string, playerName: string): void {
  if (confirm(`¿Estás seguro de que deseas eliminar a "${playerName}"?`)) {
    this.playerService.deletePlayer(id).subscribe({
      next: () => {
        this.players = this.players.filter(p => p.id !== id);
        this.error = '';
      },
      error: (err) => {
        this.error = 'Error al eliminar el jugador';
        console.error('Error deleting player:', err);
      }
    });
  }
}
}