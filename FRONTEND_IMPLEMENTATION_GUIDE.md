# Frontend Integration Guide - Admin User Management

## Resumen de Cambios Backend

Se ha implementado completamente un módulo de **Gestión de Usuarios con Control de Acceso Basado en Roles (RBAC)** en el backend (.NET).

### ✅ Implementado

#### Modelos y DTOs
- ✓ `CreateUserDto` - Datos para crear usuarios
- ✓ `UserDto` - Respuesta con datos del usuario
- ✓ `UpdateUserRequest` - Datos para actualizar usuarios

#### Servicios
- ✓ `IUserManagementService` - Interfaz de gestión
- ✓ `UserManagementService` - Implementación con validación de roles

#### Commands (Crear/Actualizar/Eliminar)
- ✓ `CreateUserCommand` + Handler + Validator
- ✓ `UpdateUserCommand` + Handler + Validator
- ✓ `DeleteUserCommand` + Handler + Validator

#### Queries (Consultas)
- ✓ `GetAllUsersQuery` + Handler
- ✓ `GetUserByIdQuery` + Handler

#### Controller
- ✓ `UserManagementController` - Endpoints REST con autorización

#### Data Access
- ✓ `IUserRepository.GetAllAsync()` - Método para listar usuarios
- ✓ `UserRepository` - Implementación

---

## API Endpoints Disponibles

**Base URL:** `http://localhost:5200/api/user-management`

| Método | Endpoint | Autorización | Descripción |
|--------|----------|--------------|-------------|
| GET | `/` | Admin, LeagueManager | Listar todos los usuarios |
| GET | `/{id}` | Cualquiera | Obtener usuario por ID |
| POST | `/` | Validación dinámica* | Crear nuevo usuario |
| PUT | `/{id}` | Cualquiera | Actualizar usuario |
| DELETE | `/{id}` | Admin | Eliminar usuario (soft delete) |

*Validación dinámica: Admin → cualquier rol; LeagueManager → TeamManager/Player/Spectator; TeamManager → Player

---

## Flujo de Login con Redirección Admin

### Paso 1: Actualizar AuthService en Frontend

El `AuthService` debe incluir los roles del usuario en la respuesta:

```typescript
// En auth.ts (models)
export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roles?: string[];        // ← AGREGAR ESTO
  createdAt?: Date;
}
```

### Paso 2: Modificar Componente de Login

Después del login exitoso, verificar si el usuario es Admin:

```typescript
// En login.component.ts (pseudocódigo)

this.authService.login(credentials).subscribe({
  next: (response) => {
    // Verificar si es Admin
    if (response.user.roles?.includes('Admin')) {
      // Redirigir a panel de administración
      this.router.navigate(['/admin/users']);
    } else {
      // Redirigir a home o dashboard normal
      this.router.navigate(['/dashboard']);
    }
  },
  error: (err) => {
    this.error = 'Credenciales inválidas';
  }
});
```

---

## Crear Módulo Admin de Gestión de Usuarios

### Estructura de Carpetas Recomendada

```
src/app/features/admin/
├── admin-routing.module.ts
├── admin.module.ts
├── users/
│   ├── user-list/
│   │   ├── user-list.component.ts
│   │   ├── user-list.component.html
│   │   ├── user-list.component.scss
│   │   └── user-list.component.spec.ts
│   ├── user-form/
│   │   ├── user-form.component.ts
│   │   ├── user-form.component.html
│   │   ├── user-form.component.scss
│   │   └── user-form.component.spec.ts
│   ├── user.model.ts
│   └── user-management.service.ts
└── dashboard/
    ├── dashboard.component.ts
    ├── dashboard.component.html
    └── dashboard.component.scss
```

### Crear Guard para Admin

```typescript
// src/app/core/auth/guards/admin.guard.ts

import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): boolean {
    const user = this.authService.getCurrentUser();

    if (user?.roles?.includes('Admin')) {
      return true;
    }

    this.router.navigate(['/unauthorized']);
    return false;
  }
}
```

### Usar Guard en Routing

```typescript
// src/app/features/admin/admin-routing.module.ts

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'users',
        component: UserListComponent,
        canActivate: [AdminGuard]
      },
      {
        path: 'users/create',
        component: UserFormComponent,
        canActivate: [AdminGuard]
      }
    ]
  }
];
```

---

## Crear Servicio UserManagementService

```typescript
// src/app/features/admin/users/user-management.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDto, CreateUserDto, UpdateUserRequest } from './user.model';

@Injectable({ providedIn: 'root' })
export class UserManagementService {
  private apiUrl = '/api/user-management';

  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<UserDto[]> {
    return this.http.get<UserDto[]>(this.apiUrl);
  }

  getUserById(id: string): Observable<UserDto> {
    return this.http.get<UserDto>(`${this.apiUrl}/${id}`);
  }

  createUser(user: CreateUserDto): Observable<UserDto> {
    return this.http.post<UserDto>(this.apiUrl, user);
  }

  updateUser(id: string, data: UpdateUserRequest): Observable<UserDto> {
    return this.http.put<UserDto>(`${this.apiUrl}/${id}`, data);
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
```

---

## Crear Componente: User List

```typescript
// src/app/features/admin/users/user-list/user-list.component.ts

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserManagementService } from '../user-management.service';
import { UserDto } from '../user.model';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html'
})
export class UserListComponent implements OnInit {
  users: UserDto[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    private userService: UserManagementService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.error = null;

    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar usuarios';
        this.loading = false;
        console.error(err);
      }
    });
  }

  createUser(): void {
    this.router.navigate(['/admin/users/create']);
  }

  editUser(id: string): void {
    this.router.navigate(['/admin/users/edit', id]);
  }

  deleteUser(id: string): void {
    if (confirm('¿Estás seguro que deseas eliminar este usuario?')) {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          this.users = this.users.filter(u => u.id !== id);
        },
        error: (err) => {
          alert('Error al eliminar usuario: ' + err?.error?.message);
        }
      });
    }
  }
}
```

---

## Crear Componente: User Form

```typescript
// src/app/features/admin/users/user-form/user-form.component.ts

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserManagementService } from '../user-management.service';
import { CreateUserDto } from '../user.model';

@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html'
})
export class UserFormComponent implements OnInit {
  userForm: FormGroup;
  isEditMode = false;
  loading = false;
  roles = ['Admin', 'LeagueManager', 'TeamManager', 'Player', 'Spectator'];

  constructor(
    private fb: FormBuilder,
    private userService: UserManagementService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.userForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      password: ['', [Validators.required, this.passwordValidator]],
      role: ['Player', Validators.required],
      teamId: [''],
      leagueId: ['']
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.loadUser(id);
    }
  }

  loadUser(id: string): void {
    this.userService.getUserById(id).subscribe({
      next: (user) => {
        this.userForm.patchValue({
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.roles?.[0],
          teamId: user.teamId,
          leagueId: user.leagueId
        });
        // Remover validador de contraseña en modo edición
        this.userForm.get('password')?.clearValidators();
        this.userForm.updateValueAndValidity();
      }
    });
  }

  passwordValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) return null;

    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumber = /[0-9]/.test(value);
    const isLongEnough = value.length >= 8;

    const isValid = hasUpperCase && hasLowerCase && hasNumber && isLongEnough;
    return isValid ? null : { weakPassword: true };
  }

  submit(): void {
    if (this.userForm.invalid) {
      alert('Formulario inválido');
      return;
    }

    this.loading = true;
    const data = this.userForm.value as CreateUserDto;

    if (this.isEditMode) {
      const id = this.route.snapshot.paramMap.get('id')!;
      this.userService.updateUser(id, {
        firstName: data.firstName,
        lastName: data.lastName,
        newRole: data.role
      }).subscribe({
        next: () => {
          this.router.navigate(['/admin/users']);
        },
        error: (err) => {
          alert('Error: ' + err?.error?.message);
          this.loading = false;
        }
      });
    } else {
      this.userService.createUser(data).subscribe({
        next: () => {
          this.router.navigate(['/admin/users']);
        },
        error: (err) => {
          alert('Error: ' + err?.error?.message);
          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/admin/users']);
  }
}
```

---

## Pasos para Implementar en Frontend

1. **Actualizar AuthService** - Agregar `roles` al modelo User
2. **Crear AdminGuard** - Proteger rutas de admin
3. **Crear módulo Admin** - AdminModule con routing
4. **Crear UserManagementService** - Comunicación con API
5. **Crear User Models** - Interfaces TypeScript
6. **Crear User List Component** - Tabla de usuarios
7. **Crear User Form Component** - Crear/editar usuarios
8. **Modificar componente Login** - Redirigir Admin a `/admin/users`
9. **Agregar rutas** - En app routing

---

## Testing de Endpoints

Puedes usar Postman o cURL para verificar que los endpoints funcionan:

```bash
# Login como Admin
curl -X POST http://localhost:5200/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sports.com","password":"AdminPass123"}'

# Listar usuarios (usar token del login)
curl -X GET http://localhost:5200/api/user-management \
  -H "Authorization: Bearer YOUR_TOKEN"

# Crear usuario
curl -X POST http://localhost:5200/api/user-management \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email":"newuser@sports.com",
    "firstName":"John",
    "lastName":"Doe",
    "password":"SecurePass123",
    "role":"Player"
  }'
```

---

## Próximas mejoras

- [ ] Paginación en la lista de usuarios
- [ ] Búsqueda/filtrado por email, nombre, rol
- [ ] Exportar usuarios a CSV
- [ ] Cambiar contraseña de usuarios
- [ ] Reactivar usuarios desactivados
- [ ] Validación de equipos/ligas al crear usuarios

---

## Documentación Completa

Ver archivo: `ADMIN_USER_MANAGEMENT_API.md` para especificación técnica completa de todos los endpoints.

