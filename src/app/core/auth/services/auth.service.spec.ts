import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { LoginRequest, RegisterRequest, AuthResponse } from '../models/auth';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should login successfully and store token', (done) => {
    const credentials: LoginRequest = { email: 'test@example.com', password: 'password123' };
    const mockResponse: AuthResponse = {
      token: 'mock-jwt-token',
      user: { id: '1', email: 'test@example.com' }
    };

    service.login(credentials).subscribe(response => {
      expect(response).toEqual(mockResponse);
      expect(service.getToken()).toBe('mock-jwt-token');
      expect(service.isAuthenticated()).toBe(true);
      done();
    });

    const req = httpMock.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });

  it('should register successfully and store token', (done) => {
    const registerData: RegisterRequest = {
      email: 'newuser@example.com',
      password: 'password123',
      confirmPassword: 'password123'
    };
    const mockResponse: AuthResponse = {
      token: 'mock-jwt-token',
      user: { id: '2', email: 'newuser@example.com' }
    };

    service.register(registerData).subscribe(response => {
      expect(response).toEqual(mockResponse);
      expect(service.getToken()).toBe('mock-jwt-token');
      done();
    });

    const req = httpMock.expectOne('/api/auth/register');
    expect(req.request.method).toBe('POST');
    // Verificar que confirmPassword NO se envía al servidor
    expect(req.request.body).not.toHaveProperty('confirmPassword');
    req.flush(mockResponse);
  });

  it('should logout and clear token', (done) => {
    // Primero establecer un token
    localStorage.setItem('auth_token', 'mock-token');
    service['isAuthenticatedSubject'].next(true);

    service.logout();

    expect(service.getToken()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    done();
  });

  it('should handle login error', (done) => {
    const credentials: LoginRequest = { email: 'test@example.com', password: 'wrong' };

    service.login(credentials).subscribe(
      () => fail('should have failed'),
      (error) => {
        expect(service.getToken()).toBeNull();
        expect(service.isAuthenticated()).toBe(false);
        done();
      }
    );

    const req = httpMock.expectOne('/api/auth/login');
    req.error(new ErrorEvent('Unauthorized'), { status: 401 });
  });
});
