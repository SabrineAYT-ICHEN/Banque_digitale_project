import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RoleService } from '../../services/role.service';
import { AuthService } from '../../services/auth.service';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  adminOnly?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
  isCollapsed = false;

  navItems: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'bi-speedometer2' },
    { label: 'Clients', route: '/clients', icon: 'bi-people' },
    { label: 'Comptes', route: '/comptes', icon: 'bi-bank2' },
    { label: 'Utilisateurs', route: '/users', icon: 'bi-person-gear', adminOnly: true }
  ];

  constructor(
    public roleService: RoleService,
    private authService: AuthService
  ) {}

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
  }
}

