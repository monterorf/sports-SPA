# 🔐 Módulo de Autenticación - Guía de Uso

## 📁 Estructura Creada

```
src/app/
├── core/
│   └── auth/
│       ├── models/
│       │   └── auth.ts              # Tipos: User, AuthResponse, LoginRequest, RegisterRequest
│       ├── services/
│       │   ├── auth.service.ts       # Servicio principal de autenticación
│       │   └── auth.service.spec.ts  # Tests del servicio
│       ├── interceptors/
│       │   └── auth.interceptor.ts   # Interceptor HTTP para adjuntar token JWT
│       └── guards/
│           └── auth.guard.ts         # Guard para rutas protegidas
│
├── features/
│   └── auth/
│       ├── login/
│       │   ├── login.ts              # Componente Login
│       │   ├── login.html
│       │   ├── login.scss
│       │   └── login.spec.ts
│       └── register/
│           ├── register.ts           # Componente Register
│           ├── register.html
│           ├── register.scss
│           └── register.spec.ts
│
├── app.routes.ts    ← ACTUALIZADO con rutas de auth y guards
├── app.config.ts    ← ACTUALIZADO con AuthInterceptor
└── shared/
    └── components/
        └── navbar/
            ├── navbar.ts            ← ACTUALIZADO con estado de auth
            ├── navbar.html          ← Botones Login/Register/Logout
            └── navbar.scss          ← Estilos mejorados
```

---

## 🔑 Endpoints Backend Requeridos

Debes implementar estos endpoints en tu backend:

### 1. Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response (200):
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "1",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### 2. Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "newuser@example.com",
  "password": "password123",
  "name": "Jane Doe"
}

Response (201):
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "2",
    "email": "newuser@example.com",
    "name": "Jane Doe"
  }
}
```

---

## 🛣️ Rutas Configuradas

### Públicas (sin autenticación)
- `GET /teams` - Ver lista de equipos
- `GET /teams/:id` - Ver detalle de equipo
- `/auth/login` - Pantalla de login
- `/auth/register` - Pantalla de registro

### Protegidas (requieren autenticación)
- `/players` - Listar jugadores
- `/players/new` - Crear jugador
- `/players/:id` - Editar jugador
- `/matches` - Listar partidos
- `/teams/new` - Crear equipo
- `/teams/edit/:id` - Editar equipo

---

## 🔐 Cómo Funciona

### 1. **Token Storage**
- El JWT se guarda en `localStorage` bajo la key `auth_token`
- Se persiste entre sesiones del navegador

### 2. **Interceptor HTTP**
- Automáticamente adjunta el token en el header `Authorization: Bearer {token}`
- Se aplica a TODOS los requests HTTP
- Si recibe un 401 (Unauthorized), limpia el token y redirige a `/auth/login`

### 3. **Guard de Rutas**
- Verifica si el usuario está autenticado antes de permitir acceso
- Si no está autenticado, redirige a login con `returnUrl` para volver después

### 4. **Navbar Dinámico**
- Muestra `Login | Register` si NO está autenticado
- Muestra botón `Logout` si está autenticado
- Oculta rutas de players/matches si no está autenticado

---

## 💻 Uso en Componentes

```typescript
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/auth/services/auth.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-example',
  standalone: true,
  template: `
    <div *ngIf="isAuthenticated$ | async">
      ¡Bienvenido {{ (currentUser$ | async)?.email }}!
    </div>
  `
})
export class ExampleComponent implements OnInit {
  isAuthenticated$!: Observable<boolean>;
  currentUser$: Observable<User | null>;

  constructor(private authService: AuthService) {
    this.currentUser$ = this.authService.currentUser$;
  }

  ngOnInit() {
    this.isAuthenticated$ = this.authService.isAuthenticated$;
  }

  logout() {
    this.authService.logout();
  }
}
```

---

## 🧪 Testing

Todos los componentes y servicios tienen tests básicos:

```bash
npm test
```

---

## 🔄 Flujo Completo

1. **Usuario NO autenticado**
   - Ve el navbar con botones Login/Register
   - Puede ver Teams (público)
   - Si intenta acceder a `/players`, redirige a `/auth/login`

2. **Usuario hace Login**
   - Form valida email y password
   - Se envía `POST /api/auth/login`
   - Backend retorna token + user
   - Token se guarda en localStorage
   - Se redirige a la URL anterior o a `/`

3. **Usuario autenticado**
   - Navbar muestra botón Logout
   - Puede acceder a Players y Matches
   - Todos los requests llevan el JWT en el header
   - Si el token expira (401), se limpia y redirige a login

4. **Usuario hace Logout**
   - Se limpia localStorage
   - Se limpia el estado de autenticación
   - Navbar vuelve a mostrar Login/Register

---

## ⚙️ Configuración

### Si necesitas cambiar la URL base de la API:
En `src/app/core/auth/services/auth.service.ts`:
```typescript
const API_URL = '/api/auth'; // ← Cambiar aquí
```

### Si necesitas usar sessionStorage en lugar de localStorage:
En `src/app/core/auth/services/auth.service.ts`:
```typescript
// Cambiar todas las instancias de:
localStorage.setItem(STORAGE_KEY, response.token);
// Por:
sessionStorage.setItem(STORAGE_KEY, response.token);
```

### Para agregar más validaciones:
Edita el FormGroup en los componentes Login/Register:
```typescript
this.loginForm = this.formBuilder.group({
  email: ['', [Validators.required, Validators.email]],
  password: ['', [Validators.required, Validators.minLength(6)]]
  // ← Agregar más campos/validadores aquí
});
```

---

## ✅ Próximos Pasos

1. **Implementar endpoints en backend** (`/api/auth/login`, `/api/auth/register`)
2. **Testear login/register** en la aplicación
3. **Validar que el token se envía** en requests (abre DevTools > Network)
4. **Implementar renovación de tokens** si tu JWT expira
5. **Agregar más validaciones** de negocio si es necesario

---

**¡Listo para usar!** 🚀
