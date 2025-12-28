import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { Observable, tap } from 'rxjs';
import { RoleService } from './role.service';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  userId: number;
  roles?: string[];
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private roleService = inject(RoleService, { optional: true });
  
  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  login(username: string, password: string): Observable<AuthResponse> {
    const loginRequest: LoginRequest = { username, password };
    
    return this.apiService.post<AuthResponse>('/auth/login', loginRequest).pipe(
      tap(response => {
        if (response.token) {
          localStorage.setItem('token', response.token);
          localStorage.setItem('username', response.username);
          localStorage.setItem('userId', response.userId.toString());
          if (response.roles && this.roleService) {
            this.roleService.setRoles(response.roles);
          }
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('userId');
    if (this.roleService) {
      this.roleService.clearRoles();
    }
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUsername(): string | null {
    return localStorage.getItem('username');
  }

  changePassword(currentPassword: string, newPassword: string): Observable<any> {
    const changePasswordRequest = {
      currentPassword,
      newPassword
    };
    return this.apiService.post<any>('/auth/change-password', changePasswordRequest);
  }
}













