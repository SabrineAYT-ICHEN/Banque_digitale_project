import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { UserService, UserDTO } from '../../services/user.service';
import { ConfirmService } from '../../services/confirm.service';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit, OnDestroy {
  users: UserDTO[] = [];
  filteredUsers: UserDTO[] = [];
  searchTerm: string = '';
  isLoading: boolean = true;
  errorMessage: string = '';
  successMessage: string = '';
  private routerSubscription?: Subscription;

  constructor(
    private userService: UserService,
    private router: Router,
    private confirmService: ConfirmService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        if (event.url === '/users') {
          this.loadUsers();
        }
      });
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.userService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.filteredUsers = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des utilisateurs:', err);
        this.errorMessage = 'Erreur lors du chargement des utilisateurs';
        this.isLoading = false;
      }
    });
  }

  searchUsers(): void {
    if (!this.searchTerm.trim()) {
      this.filteredUsers = this.users;
      return;
    }
    const term = this.searchTerm.toLowerCase();
    this.filteredUsers = this.users.filter(
      user =>
        user.username?.toLowerCase().includes(term) ||
        user.email?.toLowerCase().includes(term) ||
        user.roles?.some(role => role.toLowerCase().includes(term))
    );
  }


  async deleteUser(id: number): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: 'Supprimer l\'utilisateur',
      message: 'Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.',
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      type: 'danger'
    });
    
    if (!confirmed) {
      return;
    }
    
    this.userService.deleteUser(id).subscribe({
      next: () => {
        this.loadUsers();
        this.successMessage = 'Utilisateur supprimé avec succès';
        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Erreur lors de la suppression de l\'utilisateur';
        setTimeout(() => {
          this.errorMessage = '';
        }, 3000);
      }
    });
  }

  getRolesDisplay(roles?: string[]): string {
    if (!roles || roles.length === 0) return 'Aucun rôle';
    return roles.join(', ');
  }

  getRoleClass(role?: string): string {
    if (!role) return '';
    const roleUpper = role.toUpperCase();
    if (roleUpper.includes('ADMIN')) return 'ADMIN';
    if (roleUpper.includes('EMPLOYE')) return 'EMPLOYE';
    return '';
  }

  addUser(): void {
    this.router.navigate(['/users/new']);
  }

  editUser(id: number): void {
    this.router.navigate(['/users/edit', id]);
  }
}

