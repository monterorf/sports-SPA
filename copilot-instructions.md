# Sports Web - Instrucciones para Desarrollo
## Dependencias del Backend

Antes de implementar CRUD completo en el frontend, **verificar que el backend tenga estos endpoints**:

- [ ] `GET /api/[entities]` - Obtener todos
- [ ] `GET /api/[entities]/{id}` - Obtener por ID (necesario para editar)
- [ ] `POST /api/[entities]` - Crear nuevo
- [ ] `PUT /api/[entities]/{id}` - Actualizar (necesario para editar)
- [ ] `DELETE /api/[entities]/{id}` - Eliminar/borrado lógico (necesario para listar)
- [ ] `POST /api/files/upload?folder=[name]` - Subir archivos (si la entidad tiene fotos/logos)

**Estado Actual:**
- ✅ Teams: todos implementados
- ⚠️ Players: solo GET /all y POST; falta GET/{id}, PUT/{id}, DELETE/{id}
- Players: sin endpoint de upload de archivos

**Impacto:** Si faltan endpoints, el frontend no puede:
- Editar registros (necesita GET/{id})
- Eliminar registros (necesita DELETE/{id})
- Actualizar registros (necesita PUT/{id})


## Stack & Estructura

- **Framework**: Angular 19+ standalone components
- **Patterns**: 
  - Services en `src/app/core/services/`
  - Componentes en `src/app/features/` o `shared/`
  - Modelos en `src/app/core/models/`

## Convenciones Clave

1. **Validación**: Siempre valida con `npm run build` antes de completar
2. **Conversión de datos**: Usa helpers como `playerFormToRequest()` para payloads
3. **Tests**: Crear .spec.ts para cada componente/servicio
4. **Imports**: Usar relative paths en componentes, absolute en servicios

## Antes de Agregar Funcionalidad

- [ ] Verificar que no exista ya en core/services
- [ ] Crear modelo en core/models si es necesario
- [ ] Separar lógica en servicio (core) vs presentación (component)

## Patrones de Formularios

- Usar `FormBuilder` + `FormGroup` en componentes
- Validación: `required`, `minLength`, `pattern`
- Helpers para convertir datos antes de enviar
- Manejo de files: preview antes de subir, validar tamaño/tipo
- Estados: `loading`, `error`, `uploadingLogo`
- Mostrar errores al usuario con `@if (error) { ... }`


## Servicios (Core)

- Métodos CRUD: `getAll()`, `getById()`, `create()`, `update()`, `delete()`
- Inyectar `HttpClient` con `providedIn: 'root'`
- Base URL centralizada en configuración
- Manejo de errores con `catchError`
- Retornar observables (no suscribirse)

## Testing (.spec.ts)

- Servicios: mockear HttpClient, testear métodos CRUD
- Componentes: fixture, detectChanges, testear eventos
- Usar `fakeAsync`, `tick` para async operations
- Cubrir casos: éxito, error, loading

## Modelos (core/models)

- Interfaces para entidades: `Team`, `Player`, `Match`
- Enums para tipos: `SportType`, `MatchStatus`
- DTOs separados si es necesario (ej: payloads POST vs respuestas)

## Routing (app.routes.ts)

- Routes organizadas por feature
- Lazy loading si hay features grandes
- Usar `routerLink` en templates
- Guards (autenticación si la agregamos)

## Estilos y Componentes Compartidos

- Usar `shared/components/` para reutilizar: loading-spinner, navbar
- Variables SCSS en archivos centrales
- Mensajes de error y success consistentes
- Validación visual en formularios


## Checklist: Agregar Nueva Entidad (CRUD Completo)

### 1. Modelos (core/models/[entity].ts)

- [ ] Crear interface principal (respuesta del API): `Entity`
  - Incluir `id`, `createdAt`, `updatedAt`, `isActive`
- [ ] Crear interface de request: `CreateEntityRequest` (con PascalCase para el backend C#)
- [ ] Crear interface de formulario: `EntityFormModel` (camelCase)
- [ ] Helpers:
  - [ ] `createEmptyEntityForm()` - modelo vacío
  - [ ] `entityFormToRequest()` - convertir form a request (convertir enums a strings, trim, Number())

### 2. Servicio (core/services/[entity].ts)

- [ ] Inyectar `HttpClient` con `providedIn: 'root'`
- [ ] URL base: `private readonly apiUrl = 'http://localhost:5200/api/[entities]'`
- [ ] Métodos CRUD:
  - [ ] `getAll[Entities](): Observable<Entity[]>` 
  - [ ] `get[Entity]ById(id: string): Observable<Entity>`
  - [ ] `create[Entity](entity: CreateEntityRequest): Observable<string>` (retorna ID)
  - [ ] `update[Entity](id: string, entity: CreateEntityRequest): Observable<void>`
  - [ ] `delete[Entity](id: string): Observable<void>` (borrado lógico)
  - [ ] `uploadFile(file: File, folder: string): Observable<{success, fileUrl}>` (si maneja archivos)
- [ ] Error handling: `private handleError()` con `catchError`
- [ ] Importar `map` en operadores si necesita `uploadFile`

### 3. Rutas (app.routes.ts)

- [ ] Agregar ruta lista: `{ path: '[entities]', component: [Entity]ListComponent }`
- [ ] Agregar ruta crear: `{ path: '[entities]/new', component: [Entity]FormComponent }`
- [ ] Agregar ruta editar: `{ path: '[entities]/:id', component: [Entity]FormComponent }`
- [ ] **Orden importante**: rutas específicas (`/new`, `/:id`) ANTES de wildcard

### 4. Componentes - Lista (features/[entity]/[entity]-list)

**[entity]-list.ts:**
- [ ] Inyectar servicio y router
- [ ] Propiedades: `entities[], loading, error`
- [ ] `ngOnInit()`: llamar `load[Entities]()`
- [ ] Método `load[Entities]()`: suscribirse a servicio
- [ ] Método `delete[Entity](id, name)`: confirm + suscribirse a delete
  - Filtrar array local: `this.entities = this.entities.filter(e => e.id !== id)`
- [ ] Helpers: `calculateAge()`, `getImageUrl()` si aplica

**[entity]-list.html:**
- [ ] Encabezado con botón "Nuevo"
- [ ] Loading spinner
- [ ] Error message con botón retry
- [ ] Empty state
- [ ] Tabla con columnas relevantes
- [ ] Columna "Acciones" con botones Edit + Delete
  - Edit: `[routerLink]="['/[entities]', entity.id]"`
  - Delete: `(click)="delete[Entity](entity.id, entity.name)"`

**[entity]-list.scss:**
- [ ] Estilos: tabla, badges, botones de acción
- [ ] Responsive: `@media (max-width: 768px)`

### 5. Componentes - Formulario (features/[entity]/[entity]-form)

**[entity]-form.ts:**
- [ ] Inyectar: `FormBuilder`, `[Entity]Service`, servicios relacionados, `Router`, `ActivatedRoute`
- [ ] Propiedades:
  - [ ] `[entity]Form: FormGroup`
  - [ ] `isEditMode = false`, `[entity]Id: string | null = null`
  - [ ] `loading = false`, `loadingDeps = true`, `error = ''`
  - [ ] Si hay archivos: `selected[File]File, [file]Preview, uploading[File]`
- [ ] `ngOnInit()`:
  - [ ] Detectar ID: `this.playerId = this.route.snapshot.paramMap.get('id')`
  - [ ] `initForm()` → crear FormGroup con validadores
  - [ ] `loadDeps()` → cargar equipos, etc.
  - [ ] Si editMode: `loadEntity(id)`
- [ ] `loadEntity(id)`: obtener datos y `patchValue()` al form
- [ ] `onSubmit()`:
  - [ ] Validar form
  - [ ] Si hay archivo nuevo: `uploadFile()` primero
  - [ ] Convertir con helper: `entityFormToRequest()`
  - [ ] Llamar servicio (create o update según `isEditMode`)
  - [ ] Navegar a lista o mostrar error
- [ ] Métodos de archivo (si aplica):
  - [ ] `onFileSelected()` - validar tipo/tamaño, preview, preview clear
  - [ ] `isValidImageFile()` - whitelist de tipos
  - [ ] `uploadFile()` - async, manejo de errores
- [ ] `isFieldInvalid()`, `getFieldError()` - mostrar errores al usuario

**[entity]-form.html:**
- [ ] Título dinámico: `{{ isEditMode ? 'Editar' : 'Nuevo' }}`
- [ ] Error alert si `error`
- [ ] Form fields con:
  - [ ] `formControlName` + validación
  - [ ] `[class.invalid]` si inválido
  - [ ] Error text: `@if (isFieldInvalid('field'))`
- [ ] Si hay archivos:
  - [ ] Preview: `@if (preview) { <img>, botón Cambiar }`
  - [ ] Input: `@if (!preview) { <input type="file"> }`
  - [ ] Uploading: `@if (uploading) { <p>Subiendo... }`
- [ ] Botones: Cancelar + Crear/Actualizar
  - [ ] Botón submit: `[disabled]="loading || form.invalid"`
  - [ ] Texto dinámico: `{{ loading ? 'Guardando...' : (isEditMode ? '✏️ Actualizar' : '➕ Crear') }}`

**[entity]-form.scss:**
- [ ] Estilos del formulario
- [ ] Preview de archivo (si aplica)
- [ ] Validación visual de campos

### 6. Integración Final

- [ ] Verificar imports en archivos `.ts`
- [ ] Correr `npm run build` - debe compilar sin errores
- [ ] Pruebas manuales:
  - [ ] Crear nuevo
  - [ ] Editar existente
  - [ ] Eliminar (borrado lógico)
  - [ ] Si hay archivos: subir y verificar URL
  - [ ] Validaciones de formulario
  - [ ] Manejo de errores

---

## Notas Importantes

**Payloads del Backend (C#):**
- Los campos en `CreateEntityRequest` deben estar en **PascalCase** (FirstName, LastName)
- Los enums se envían como **string literal** (Position[form.position] → "Midfielder")
- Borrado lógico: DELETE endpoint marca `isActive = false` (no elimina registros)

**Subida de Archivos:**
- Endpoint: POST `/api/files/upload?folder=[folder-name]`
- Retorna: `{ success: boolean, fileUrl: string }`
- Completar URL: `http://localhost:5200${response.fileUrl}`
- Validar: tipo (image/jpeg, etc), tamaño (máx 5MB)
- Enviar URL en payload, NO base64

**Rutas Críticas:**
- Orden importa: `/players/new` ANTES de `/players/:id`
- Edit y Create usan mismo componente: detectar con `this.route.snapshot.paramMap.get('id')`