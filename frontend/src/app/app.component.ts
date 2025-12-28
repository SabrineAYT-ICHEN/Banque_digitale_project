import { Component, OnInit } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar/navbar.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { ThemeService } from './services/theme.service';
import { ToastComponent } from './components/shared/toast/toast.component';
import { ConfirmDialogComponent } from './components/shared/confirm-dialog/confirm-dialog.component';
import { AuthService } from './services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, NavbarComponent, SidebarComponent, ToastComponent, ConfirmDialogComponent],
  template: `
    <app-navbar *ngIf="showNavbarAndSidebar"></app-navbar>
    <app-sidebar *ngIf="showNavbarAndSidebar"></app-sidebar>
    <router-outlet></router-outlet>
    <app-toast></app-toast>
    <app-confirm-dialog></app-confirm-dialog>
  `
})
export class AppComponent implements OnInit {
  title = 'Banque Digitale';
  showNavbarAndSidebar = false;

  constructor(
    private themeService: ThemeService,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.themeService.getCurrentTheme();
    
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const url = event.urlAfterRedirects;
        this.showNavbarAndSidebar = this.authService.isAuthenticated() && url !== '/login';
      });
    
    const currentUrl = this.router.url;
    this.showNavbarAndSidebar = this.authService.isAuthenticated() && currentUrl !== '/login';
    
    if (!this.authService.isAuthenticated() && currentUrl !== '/login') {
      this.router.navigate(['/login']);
    }
  }
}

