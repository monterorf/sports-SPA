import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TeamService } from '../../../core/services/team';
import { SportType } from '../../../core/models/enums';
import { CreateTeamRequest } from '../../../core/models/team';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-team-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './team-form.html',
  styleUrl: './team-form.scss'
})
export class TeamFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private teamService = inject(TeamService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  teamForm!: FormGroup;
  isEditMode = false;
  teamId: string | null = null;
  loading = false;
  error = '';
  sportTypes = Object.entries(SportType)
    .filter(([key, value]) => typeof value === 'number')
    .map(([key, value]) => ({ label: key, value: value as SportType }));

  ngOnInit(): void {
    this.teamId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.teamId;

    this.initForm();

    if (this.isEditMode && this.teamId) {
      this.loadTeam(this.teamId);
    }
  }

  private initForm(): void {
    this.teamForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      shortName: ['', [Validators.required, Validators.maxLength(5)]],
      logo: ['', Validators.required],
      foundedDate: ['', Validators.required],
      city: ['', Validators.required],
      country: ['', Validators.required],
      stadium: ['', Validators.required],
      sportType: [SportType.Football, Validators.required]
    });
  }

  private loadTeam(id: string): void {
    this.loading = true;
    this.teamService.getTeamById(id).subscribe({
      next: (team) => {
        this.teamForm.patchValue({
          name: team.name,
          shortName: team.shortName,
          logo: team.logo,
          foundedDate: team.foundedDate.split('T')[0], // Format for input[type="date"]
          city: team.city,
          country: team.country,
          stadium: team.stadium,
          sportType: team.sportType
        });
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar el equipo';
        this.loading = false;
        console.error(err);
      }
    });
  }

onSubmit(): void {
  if (this.teamForm.invalid) {
    this.teamForm.markAllAsTouched();
    return;
  }

  this.loading = true;
  this.error = '';

  const formValue = this.teamForm.value;
 const request: any = {
  id: this.isEditMode ? this.teamId : undefined,
  name: formValue.name,
  shortName: formValue.shortName,
  logo: formValue.logo,
  foundedDate: formValue.foundedDate + 'T00:00:00',
  city: formValue.city,
  country: formValue.country,
  stadium: formValue.stadium,
  sportType: Number(formValue.sportType)
};

  // Si está en modo edición, actualizar; si no, crear
  const request$ = this.isEditMode && this.teamId
    ? this.teamService.updateTeam(this.teamId, request)
    : this.teamService.createTeam(request).pipe(
        map(() => undefined) // Convertir Observable<string> a Observable<void>
      );

  request$.subscribe({
    next: () => {
      this.router.navigate(['/teams']);
    },
    error: (err: Error) => {
      this.error = this.isEditMode ? 'Error al actualizar el equipo' : 'Error al guardar el equipo';
      this.loading = false;
      console.error(err);
    }
  });
}

  onCancel(): void {
    this.router.navigate(['/teams']);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.teamForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.teamForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return 'Este campo es requerido';
      if (field.errors['minlength']) return `Mínimo ${field.errors['minlength'].requiredLength} caracteres`;
      if (field.errors['maxlength']) return `Máximo ${field.errors['maxlength'].requiredLength} caracteres`;
    }
    return '';
  }
}