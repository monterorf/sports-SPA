import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { PlayerService } from '../../../core/services/player';
import { TeamService } from '../../../core/services/team';
import { Position } from '../../../core/models/enums';
import { playerFormToRequest } from '../../../core/models/player';
import { Team } from '../../../core/models/team';
import { map } from 'rxjs';


@Component({
  selector: 'app-player-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './player-form.html',
  styleUrl: './player-form.scss',
})
export class PlayerFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private playerService = inject(PlayerService);
  private teamService = inject(TeamService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  playerForm!: FormGroup;
  teams: Team[] = [];
  loading = false;
  loadingTeams = true;
  error = '';
  
  isEditMode = false;
  playerId: string | null = null;

  selectedPhotoFile: File | null = null;
  photoPreview: string | null = null;
  uploadingPhoto = false;

  positions = Object.entries(Position)
    .filter(([key, value]) => typeof value === 'number')
    .map(([key, value]) => ({
      label: key.replace(/_/g, ' '),
      value: value as Position,
    }));

  ngOnInit(): void {
    this.playerId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.playerId;

    this.initForm();
    this.loadTeams();

    if (this.isEditMode && this.playerId) {
      this.loadPlayer(this.playerId);
    }
  }

  private initForm(): void {
    this.playerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      dateOfBirth: ['', Validators.required],
      nationality: ['', Validators.required],
      height: [
        '',
        [Validators.required, Validators.min(50), Validators.max(250)],
      ],
      weight: [
        '',
        [Validators.required, Validators.min(30), Validators.max(200)],
      ],
      position: [Position.Midfielder, Validators.required],
      jerseyNumber: [
        '',
        [Validators.required, Validators.min(1), Validators.max(99)],
      ],
      photo: [''],
      teamId: ['', Validators.required],
    });
  }

  private loadTeams(): void {
    this.loadingTeams = true;
    this.teamService.getAllTeams().subscribe({
      next: (data) => {
        this.teams = data.filter((t) => t.isActive);
        this.loadingTeams = false;
      },
      error: (err) => {
        this.error = 'Error al cargar equipos';
        this.loadingTeams = false;
        console.error(err);
      },
    });
  }

  private loadPlayer(id: string): void {
    this.loading = true;
    this.playerService.getPlayerById(id).subscribe({
      next: (player) => {
        this.playerForm.patchValue({
          firstName: player.firstName,
          lastName: player.lastName,
          dateOfBirth: player.dateOfBirth.split('T')[0],
          nationality: player.nationality,
          height: player.height,
          weight: player.weight,
          position: Position[player.position as keyof typeof Position],
          jerseyNumber: player.jerseyNumber,
          photo: player.photo,
          teamId: player.teamId,
        });

        if (player.photo) {
          this.photoPreview = player.photo;
        }

        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar el jugador';
        this.loading = false;
        console.error(err);
      },
    });
  }

 async onSubmit(): Promise<void> {
  if (this.playerForm.invalid) {
    this.playerForm.markAllAsTouched();
    return;
  }

  this.loading = true;
  this.error = '';

  // Subir foto si existe
  let photoUrl = this.isEditMode ? this.playerForm.value.photo : null;

  if (this.selectedPhotoFile) {
    photoUrl = await this.uploadPhoto();
    if (!photoUrl) {
      this.loading = false;
      return;
    }
  }

  const formValue = this.playerForm.getRawValue();
  const request = playerFormToRequest(formValue);

  if (photoUrl) {
    request.photo = photoUrl;
  }

    if (this.isEditMode) {
    request.id = this.playerId!;
  }



  const request$ = this.isEditMode
    ? this.playerService.updatePlayer(this.playerId!, request).pipe(
        map(() => undefined)  // ← Convierte a void
      )
    : this.playerService.createPlayer(request).pipe(
        map(() => undefined)  // ← Convierte a void
      );

  request$.subscribe({
    next: () => {
      alert(this.isEditMode ? 'Jugador actualizado' : 'Jugador creado');
      this.router.navigate(['/players']);
    },
    error: (err: Error) => {
      this.error = `Error al ${this.isEditMode ? 'actualizar' : 'crear'} el jugador`;
      this.loading = false;
      console.error(err);
    },
  });
}

  onCancel(): void {
    this.router.navigate(['/players']);
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files;

    if (files && files.length > 0) {
      const file = files[0];

      if (!this.isValidImageFile(file)) {
        this.error = 'Solo se permiten archivos de imagen (JPG, PNG, GIF, WebP)';
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        this.error = 'La imagen no debe exceder 5MB';
        return;
      }

      this.selectedPhotoFile = file;
      this.error = '';

      const reader = new FileReader();
      reader.onload = (e) => {
        this.photoPreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  private isValidImageFile(file: File): boolean {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    return allowedTypes.includes(file.type);
  }

  async uploadPhoto(): Promise<string | null> {
    if (!this.selectedPhotoFile) return null;

    this.uploadingPhoto = true;

    try {
      const response = await this.playerService
        .uploadFile(this.selectedPhotoFile, 'player-photos')
        .toPromise();

      if (response?.success && response?.fileUrl) {
        this.uploadingPhoto = false;
        return response.fileUrl;
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      this.uploadingPhoto = false;
      this.error = 'Error al subir la foto';
      console.error('Upload error:', error);
      return null;
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.playerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.playerForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return 'Este campo es requerido';
      if (field.errors['minlength'])
        return `Mínimo ${field.errors['minlength'].requiredLength} caracteres`;
      if (field.errors['min'])
        return `Valor mínimo: ${field.errors['min'].min}`;
      if (field.errors['max'])
        return `Valor máximo: ${field.errors['max'].max}`;
    }
    return '';
  }
}