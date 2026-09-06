import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { TeamService } from '../../../core/services/team';
import { SportType } from '../../../core/models/enums';
import { CreateTeamRequest } from '../../../core/models/team';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-team-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './team-form.html',
  styleUrl: './team-form.scss',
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

  selectedLogoFile: File | null = null;
  logoPreview: string | null = null;
  uploadingLogo = false;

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
      shortName: ['', [Validators.required, Validators.maxLength(10)]],
      logo: [''],
      foundedDate: ['', Validators.required],
      city: ['', Validators.required],
      country: ['', Validators.required],
      stadium: ['', Validators.required],
      sportType: [SportType.Football, Validators.required],
      isActive: [true],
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
          sportType: SportType[team.sportType as keyof typeof SportType],
          isActive: team.isActive,
        });
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar el equipo';
        this.loading = false;
        console.error(err);
      },
    });
  }

  onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files;

    if (files && files.length > 0) {
      const file = files[0];

      // Validar tipo de archivo
      if (!this.isValidImageFile(file)) {
        alert('Por favor, selecciona una imagen válida (JPG, PNG, GIF, WebP)');
        return;
      }

      // Validar tamaño (ej: máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('El archivo no debe exceder 5MB');
        return;
      }

      this.selectedLogoFile = file;

      // Mostrar preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.logoPreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  private isValidImageFile(file: File): boolean {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    return allowedTypes.includes(file.type);
  }

  async uploadLogo(): Promise<string | null> {
    if (!this.selectedLogoFile) return null;

    this.uploadingLogo = true;

    try {
      const response = await this.teamService
        .uploadFile(this.selectedLogoFile, 'team-logos')
        .toPromise();

      if (response?.success && response?.fileUrl) {
        this.uploadingLogo = false;
        return response.fileUrl;
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      this.uploadingLogo = false;
      alert('Error al subir el logo');
      console.error('Upload error:', error);
      return null;
    }
  }

  async onSubmit(): Promise<void> {
    if (!this.teamForm.valid) {
          // Detectar qué campos son inválidos
    const invalidFields: string[] = [];
    Object.keys(this.teamForm.controls).forEach(key => {
      const control = this.teamForm.get(key);
      if (control && control.invalid) {
        invalidFields.push(`${key}: ${JSON.stringify(control.errors)}`);
      }
    });
    
    console.error('Campos inválidos:', invalidFields);
      alert('Por favor, completa el formulario correctamente');
      return;
    }

    if (
      !this.isEditMode &&
      !this.selectedLogoFile &&
      !this.teamForm.value.logo
    ) {
      alert('Debes seleccionar un logo para crear un equipo');
      return;
    }

    // Si hay un logo seleccionado, subirlo primero
    let logoUrl = this.isEditMode ? this.teamForm.value.logo : null;

    if (this.selectedLogoFile) {
      logoUrl = await this.uploadLogo();
      if (!logoUrl) {
        return; // No continuar si falla la subida
      }
    }

    const formValue = this.teamForm.value;

    const request: any = {
      id: this.isEditMode ? this.teamId : undefined,
      name: formValue.name,
      shortName: formValue.shortName,
      logo: logoUrl || formValue.logo,
      foundedDate: formValue.foundedDate + 'T00:00:00',
      city: formValue.city,
      country: formValue.country,
      stadium: formValue.stadium,
      isActive: formValue.isActive,
      sportType: Number(formValue.sportType),
    };

    const request$ = this.isEditMode
      ? this.teamService.updateTeam(this.teamId!, request)
      : this.teamService.createTeam(request).pipe(map(() => undefined));

    request$.subscribe({
      next: () => {
        alert(this.isEditMode ? 'Equipo actualizado' : 'Equipo creado');
        this.router.navigate(['/teams']);
      },
      error: (err: Error) => {
        alert('Error al guardar el equipo: ' + err.message);
        console.error('Error:', err);
      },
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
      if (field.errors['minlength'])
        return `Mínimo ${field.errors['minlength'].requiredLength} caracteres`;
      if (field.errors['maxlength'])
        return `Máximo ${field.errors['maxlength'].requiredLength} caracteres`;
    }
    return '';
  }

  private sportTypeStringToNumber(value: string): SportType {
    return SportType[value as keyof typeof SportType] as SportType;
  }
}
