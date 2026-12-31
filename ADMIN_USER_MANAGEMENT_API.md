# API Documentation: User Management (Backend)

## Overview
Este documento describe los endpoints creados en el backend para la gestión de usuarios con control de acceso basado en roles.

**Base URL:** `http://localhost:5200/api/users`

**Autenticación:** Todos los endpoints requieren un token JWT en el header `Authorization: Bearer {token}`

---

## Role Hierarchy & Permissions

La jerarquía de roles determina qué usuarios pueden crear otros usuarios:

```
Admin
├── Puede crear: Admin, LeagueManager, TeamManager, Player, Spectator
└── Puede: Listar todos los usuarios, actualizar roles, eliminar usuarios

LeagueManager
├── Puede crear: TeamManager, Player, Spectator (NO Admin)
└── Puede: Listar todos los usuarios, actualizar usuarios propios

TeamManager
├── Puede crear: Player (SOLO Player)
└── Puede: Actualizar usuarios de su equipo

Player
├── Puede crear: Nadie
└── Puede: Ver su propio perfil

Spectator
├── Puede crear: Nadie
└── Puede: Ver su propio perfil
```

---

## Endpoints

### 1. GET /api/user-management
**Obtener lista de todos los usuarios**

**Autorización:** `Admin`, `LeagueManager`

**Request:**
```http
GET /api/user-management HTTP/1.1
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "admin@sports.com",
    "firstName": "Admin",
    "lastName": "User",
    "fullName": "Admin User",
    "roles": ["Admin"],
    "teamId": null,
    "leagueId": null,
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  },
  {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "email": "player@sports.com",
    "firstName": "Juan",
    "lastName": "Pérez",
    "fullName": "Juan Pérez",
    "roles": ["Player"],
    "teamId": "550e8400-e29b-41d4-a716-446655440100",
    "leagueId": null,
    "isActive": true,
    "createdAt": "2024-01-10T15:20:00Z",
    "updatedAt": "2024-01-10T15:20:00Z"
  }
]
```

**Error Responses:**
- `401 Unauthorized` - Token inválido o expirado
- `403 Forbidden` - Usuario no tiene permisos para listar usuarios

---

### 2. GET /api/user-management/{id}
**Obtener un usuario específico por ID**

**Autorización:** Cualquiera (con token válido)

**Request:**
```http
GET /api/user-management/550e8400-e29b-41d4-a716-446655440001 HTTP/1.1
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "email": "player@sports.com",
  "firstName": "Juan",
  "lastName": "Pérez",
  "fullName": "Juan Pérez",
  "roles": ["Player"],
  "teamId": "550e8400-e29b-41d4-a716-446655440100",
  "leagueId": null,
  "isActive": true,
  "createdAt": "2024-01-10T15:20:00Z",
  "updatedAt": "2024-01-10T15:20:00Z"
}
```

**Error Responses:**
- `401 Unauthorized` - Token inválido
- `404 Not Found` - Usuario no existe o está inactivo

---

### 3. POST /api/user-management
**Crear un nuevo usuario**

**Autorización:** Verificación dinámica según reglas de jerarquía
- Admin: Puede crear cualquier rol
- LeagueManager: Puede crear TeamManager, Player, Spectator
- TeamManager: Solo puede crear Player

**Request:**
```http
POST /api/user-management HTTP/1.1
Authorization: Bearer {token}
Content-Type: application/json

{
  "email": "newplayer@sports.com",
  "firstName": "Carlos",
  "lastName": "González",
  "password": "SecurePass123",
  "role": "Player",
  "teamId": "550e8400-e29b-41d4-a716-446655440100",
  "leagueId": null
}
```

**Request Fields:**
| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| email | string | ✓ | Email único del usuario |
| firstName | string | ✓ | Nombre del usuario (2-100 caracteres) |
| lastName | string | ✓ | Apellido del usuario (2-100 caracteres) |
| password | string | ✓ | Contraseña (mín. 8 caracteres, mayúscula, minúscula, número) |
| role | string | ✓ | Rol: Admin, LeagueManager, TeamManager, Player, Spectator |
| teamId | uuid | ✗ | ID del equipo (requerido para Player/TeamManager) |
| leagueId | uuid | ✗ | ID de la liga (requerido para LeagueManager) |

**Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440002",
  "email": "newplayer@sports.com",
  "firstName": "Carlos",
  "lastName": "González",
  "fullName": "Carlos González",
  "roles": ["Player"],
  "teamId": "550e8400-e29b-41d4-a716-446655440100",
  "leagueId": null,
  "isActive": true,
  "createdAt": "2024-01-20T12:00:00Z",
  "updatedAt": "2024-01-20T12:00:00Z"
}
```

**Error Responses:**
- `400 Bad Request` - Validación fallida (email duplicado, rol inválido, contraseña débil, etc.)
  ```json
  {
    "message": "El email 'newplayer@sports.com' ya está registrado"
  }
  ```
- `403 Forbidden` - No tienes permiso para crear usuarios con este rol
  ```json
  {
    "message": "No tienes permiso para crear usuarios con rol 'Admin'"
  }
  ```
- `401 Unauthorized` - Token inválido

---

### 4. PUT /api/user-management/{id}
**Actualizar información de un usuario**

**Autorización:** `Admin` (para cambiar roles), propietario (para cambiar nombre)

**Request:**
```http
PUT /api/user-management/550e8400-e29b-41d4-a716-446655440001 HTTP/1.1
Authorization: Bearer {token}
Content-Type: application/json

{
  "firstName": "Juan Carlos",
  "lastName": "Pérez García",
  "newRole": "TeamManager"
}
```

**Request Fields:**
| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| firstName | string | ✓ | Nombre actualizado (2-100 caracteres) |
| lastName | string | ✓ | Apellido actualizado (2-100 caracteres) |
| newRole | string | ✗ | Nuevo rol (Solo Admin puede cambiar roles) |

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "email": "player@sports.com",
  "firstName": "Juan Carlos",
  "lastName": "Pérez García",
  "fullName": "Juan Carlos Pérez García",
  "roles": ["TeamManager"],
  "teamId": "550e8400-e29b-41d4-a716-446655440100",
  "leagueId": null,
  "isActive": true,
  "createdAt": "2024-01-10T15:20:00Z",
  "updatedAt": "2024-01-20T14:30:00Z"
}
```

**Error Responses:**
- `400 Bad Request` - Validación fallida
- `404 Not Found` - Usuario no existe
- `401 Unauthorized` - Token inválido

---

### 5. DELETE /api/user-management/{id}
**Eliminar un usuario (soft delete - marca como inactivo)**

**Autorización:** `Admin` (solo)

**Request:**
```http
DELETE /api/user-management/550e8400-e29b-41d4-a716-446655440001 HTTP/1.1
Authorization: Bearer {token}
```

**Response (204 No Content):**
```
(vacío)
```

**Error Responses:**
- `403 Forbidden` - Solo Admin puede eliminar usuarios
- `404 Not Found` - Usuario no existe
- `401 Unauthorized` - Token inválido

---

## Data Models

### UserDto (Response)
```typescript
interface UserDto {
  id: string;              // UUID
  email: string;           // Email único
  firstName: string;       // Nombre
  lastName: string;        // Apellido
  fullName: string;        // Nombre completo (firstName + lastName)
  roles: string[];         // Array de roles
  teamId?: string;         // UUID del equipo (opcional)
  leagueId?: string;       // UUID de la liga (opcional)
  isActive: boolean;       // Estado del usuario
  createdAt: Date;         // Fecha de creación
  updatedAt: Date;         // Fecha de última actualización
}
```

### CreateUserDto (Request)
```typescript
interface CreateUserDto {
  email: string;           // Email único
  firstName: string;       // Nombre (2-100 caracteres)
  lastName: string;        // Apellido (2-100 caracteres)
  password: string;        // Contraseña (8+ caracteres, mayúscula, minúscula, número)
  role: string;           // Rol (Admin, LeagueManager, TeamManager, Player, Spectator)
  teamId?: string;        // UUID del equipo (opcional)
  leagueId?: string;      // UUID de la liga (opcional)
}
```

### UpdateUserRequest (Request)
```typescript
interface UpdateUserRequest {
  firstName: string;       // Nombre actualizado (2-100 caracteres)
  lastName: string;        // Apellido actualizado (2-100 caracteres)
  newRole?: string;        // Nuevo rol (opcional, solo Admin)
}
```

---

## Password Requirements

La contraseña debe cumplir con:
- ✓ Mínimo 8 caracteres
- ✓ Al menos una letra mayúscula
- ✓ Al menos una letra minúscula
- ✓ Al menos un número

**Ejemplos válidos:**
- `Admin@123`
- `SecurePass456`
- `MyPassword2024`

---

## HTTP Status Codes

| Código | Descripción |
|--------|-------------|
| 200 | OK - Solicitud exitosa |
| 201 | Created - Recurso creado exitosamente |
| 204 | No Content - Eliminación exitosa |
| 400 | Bad Request - Validación fallida |
| 401 | Unauthorized - Token inválido o expirado |
| 403 | Forbidden - Usuario sin permisos |
| 404 | Not Found - Recurso no encontrado |
| 500 | Internal Server Error - Error del servidor |

---

## Common Error Messages

| Error | Causa | Solución |
|-------|-------|----------|
| "El email ya está registrado" | Email duplicado | Usar un email diferente |
| "El rol no es válido" | Rol no existe | Usar: Admin, LeagueManager, TeamManager, Player, Spectator |
| "La contraseña debe contener mayúscula" | Contraseña débil | Agregar mayúsculas, minúsculas, números |
| "No tienes permiso para crear..." | Rol insuficiente | Verificar jerarquía de roles |
| "El usuario solicitante no existe" | Token corrupto/inválido | Re-autenticarse |

---

## Implementation Example (Angular)

### 1. Crear servicio de gestión de usuarios

```typescript
// user-management.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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

### 2. Usar en componente

```typescript
// admin-users.component.ts
import { Component, OnInit } from '@angular/core';
import { UserManagementService } from '../services/user-management.service';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.component.html'
})
export class AdminUsersComponent implements OnInit {
  users: UserDto[] = [];
  loading = false;

  constructor(private userService: UserManagementService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar usuarios', err);
        this.loading = false;
      }
    });
  }

  createUser(userData: CreateUserDto): void {
    this.userService.createUser(userData).subscribe({
      next: (newUser) => {
        this.users.push(newUser);
        alert('Usuario creado exitosamente');
      },
      error: (err) => {
        alert('Error: ' + err?.error?.message);
      }
    });
  }
}
```

---

## Testing with Postman/cURL

### Create User (cURL)
```bash
curl -X POST http://localhost:5200/api/user-management \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@sports.com",
    "firstName": "John",
    "lastName": "Doe",
    "password": "SecurePass123",
    "role": "Player"
  }'
```

### Get All Users
```bash
curl -X GET http://localhost:5200/api/user-management \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update User
```bash
curl -X PUT http://localhost:5200/api/user-management/USER_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Juan",
    "lastName": "González",
    "newRole": "TeamManager"
  }'
```

### Delete User
```bash
curl -X DELETE http://localhost:5200/api/user-management/USER_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Notes

- **Soft Delete**: El DELETE no elimina el registro, solo marca `isActive = false`
- **Roles inmutables**: Una vez creado con un rol, el usuario mantiene ese rol a menos que un Admin lo cambie
- **Email único**: No se pueden crear dos usuarios con el mismo email
- **Token JWT**: El token incluye el `NameIdentifier` (user ID) y los `Roles` del usuario
- **Timestamps**: Todos los timestamps están en UTC (formato ISO 8601)
- **Paginación**: Actualmente se retorna toda la lista; se puede agregar paginación si es necesario

---

## Próximos Pasos

1. Crear el módulo/componente `AdminUsersModule` en el frontend
2. Implementar tabla/grid de usuarios con búsqueda y filtrado
3. Crear formulario de creación de usuarios con validación
4. Implementar edición y eliminación de usuarios
5. Agregar redirección automática al Admin dashboard después del login
6. Proteger rutas con `AuthGuard` y verificar rol `Admin`

