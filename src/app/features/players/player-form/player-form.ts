import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { PlayerService } from '../../../core/services/player';
import { TeamService } from '../../../core/services/team';
import { Position } from '../../../core/models/enums';
import { playerFormToRequest } from '../../../core/models/player';
import { Team } from '../../../core/models/team';

@Component({
  selector: 'app-player-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './player-form.html',
  styleUrl: './player-form.scss'
})
export class PlayerFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private playerService = inject(PlayerService);
  private teamService = inject(TeamService);
  private router = inject(Router);

  playerForm!: FormGroup;
  teams: Team[] = [];
  loading = false;
  loadingTeams = true;
  error = '';

  positions = Object.entries(Position)
    .filter(([key, value]) => typeof value === 'number')
    .map(([key, value]) => ({ label: key.replace(/_/g, ' '), value: value as Position }));

  ngOnInit(): void {
    this.initForm();
    this.loadTeams();
  }

  private initForm(): void {
    this.playerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      dateOfBirth: ['', Validators.required],
      nationality: ['', Validators.required],
      height: ['', [Validators.required, Validators.min(50), Validators.max(250)]],
      weight: ['', [Validators.required, Validators.min(30), Validators.max(200)]],
      position: [Position.Midfielder, Validators.required],
      jerseyNumber: ['', [Validators.required, Validators.min(1), Validators.max(99)]],
      photo: [''],
      teamId: ['', Validators.required]
    });
  }

  private loadTeams(): void {
    this.loadingTeams = true;
    this.teamService.getAllTeams().subscribe({
      next: (data) => {
        this.teams = data.filter(t => t.isActive);
        this.loadingTeams = false;
      },
      error: (err) => {
        this.error = 'Error al cargar equipos';
        this.loadingTeams = false;
        console.error(err);
      }
    });
  }

  onSubmit(): void {
    if (this.playerForm.invalid) {
      this.playerForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = '';

    const request = playerFormToRequest(this.playerForm.getRawValue());

    this.playerService.createPlayer(request).subscribe({
      next: () => {
        this.router.navigate(['/players']);
      },
      error: (err) => {
        this.error = 'Error al crear el jugador';
        this.loading = false;
        console.error(err);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/players']);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.playerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.playerForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return 'Este campo es requerido';
      if (field.errors['minlength']) return `Mínimo ${field.errors['minlength'].requiredLength} caracteres`;
      if (field.errors['min']) return `Valor mínimo: ${field.errors['min'].min}`;
      if (field.errors['max']) return `Valor máximo: ${field.errors['max'].max}`;
    }
    return '';
  }
}