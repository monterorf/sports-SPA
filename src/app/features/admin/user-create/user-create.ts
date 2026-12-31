import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserManagementService } from '../../../core/auth/services/user-management.service';
import { UserRole, USER_ROLE_LABELS } from '../../../core/auth/models/user-role';

@Component({
  selector: 'app-user-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './user-create.html',
  styleUrls: ['./user-create.scss']
})
export class UserCreateComponent implements OnInit {
  createForm!: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  // Para mostrar requisitos
  UserRole = UserRole;
  roleLabels = USER_ROLE_LABELS;
  availableRoles = Object.values(UserRole);

  constructor(
    private formBuilder: FormBuilder,
    private userManagementService: UserManagementService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.createForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      password: ['', [Validators.required, Validators.minLength(8), this.passwordValidator]],
      confirmPassword: ['', Validators.required],
      role: [UserRole.Player, Validators.required],
      teamId: [''],
      leagueId: ['']
    }, {
      validators: this.passwordMatchValidator
    });
  }

  /**
   * Validador personalizado para contraseña
   * Debe contener: mínimo 8 caracteres, mayúscula, minúscula y número
   */
  private passwordValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.value;
    
    if (!password) {
      return null;
    }

    const errors: ValidationErrors = {};
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    if (!hasUpperCase) {
      errors['noUpperCase'] = true;
    }
    if (!hasLowerCase) {
      errors['noLowerCase'] = true;
    }
    if (!hasNumber) {
      errors['noNumber'] = true;
    }

    return Object.keys(errors).length > 0 ? errors : null;
  }

  /**
   * Validador personalizado para verificar que las contraseñas coinciden
   */
  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (!password || !confirmPassword) {
      return null;
    }

    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.createForm.invalid) {
      this.errorMessage = 'Por favor completa el formulario correctamente';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formValue = this.createForm.value;
    
    // Limpiar campos opcionales si están vacíos
    const request = {
      email: formValue.email,
      firstName: formValue.firstName,
      lastName: formValue.lastName,
      password: formValue.password,
      role: formValue.role,
      ...(formValue.teamId && { teamId: formValue.teamId }),
      ...(formValue.leagueId && { leagueId: formValue.leagueId })
    };

    this.userManagementService.createUser(request).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = '¡Usuario creado exitosamente! Redirigiendo...';
        
        setTimeout(() => {
          this.router.navigate(['/admin/users']);
        }, 2000);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Error al crear el usuario';
      }
    });
  }

  // Getters para acceso fácil en el template
  get email() {
    return this.createForm.get('email');
  }

  get firstName() {
    return this.createForm.get('firstName');
  }

  get lastName() {
    return this.createForm.get('lastName');
  }

  get password() {
    return this.createForm.get('password');
  }

  get confirmPassword() {
    return this.createForm.get('confirmPassword');
  }

  get role() {
    return this.createForm.get('role');
  }

  get passwordMismatch() {
    return this.createForm.hasError('passwordMismatch') && this.confirmPassword?.touched;
  }

  // Validadores de contraseña para mostrar requisitos
  hasMinLength(): boolean {
    return (this.password?.value?.length ?? 0) >= 8;
  }

  hasUpperCase(): boolean {
    return /[A-Z]/.test(this.password?.value);
  }

  hasLowerCase(): boolean {
    return /[a-z]/.test(this.password?.value);
  }

  hasNumber(): boolean {
    return /[0-9]/.test(this.password?.value);
  }

  /**
   * Navega de vuelta a la lista de usuarios
   */
  goBack(): void {
    this.router.navigate(['/admin/users']);
  }
}
