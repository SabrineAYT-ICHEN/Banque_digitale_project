import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private roles: string[] = [];

  constructor() {
    this.loadRolesFromStorage();
  }

  private loadRolesFromStorage(): void {
    const rolesStr = localStorage.getItem('roles');
    if (rolesStr) {
      try {
        this.roles = JSON.parse(rolesStr);
      } catch (e) {
        this.roles = [];
      }
    }
  }

  setRoles(roles: string[]): void {
    this.roles = roles || [];
    localStorage.setItem('roles', JSON.stringify(this.roles));
  }

  getRoles(): string[] {
    return [...this.roles];
  }

  hasRole(role: string): boolean {
    return this.roles.includes(role);
  }

  hasAnyRole(...roles: string[]): boolean {
    return roles.some(role => this.roles.includes(role));
  }

  isAdmin(): boolean {
    return this.hasRole('ADMIN');
  }

  isEmploye(): boolean {
    return this.hasRole('EMPLOYE') || this.isAdmin();
  }

  isEmployeOnly(): boolean {
    return this.hasRole('EMPLOYE') && !this.isAdmin();
  }

  clearRoles(): void {
    this.roles = [];
    localStorage.removeItem('roles');
  }
}

