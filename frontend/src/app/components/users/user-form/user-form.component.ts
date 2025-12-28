import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { UserService, UserDTO } from '../../../services/user.service';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.css']
})
export class UserFormComponent implements OnInit {
  userForm: UserDTO = { username: '', email: '', roles: [] };
  password: string = '';
  confirmPassword: string = '';
  errorMessage: string = '';
  successMessage: string = '';
  isEditMode: boolean = false;
  userId: number | null = null;
  isLoading: boolean = false;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  
  availableRoles: string[] = ['ADMIN', 'EMPLOYE'];

  constructor(
    private userService: UserService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.userId = +id;
      this.loadUser();
    }
  }

  loadUser(): void {
    if (!this.userId) return;
    this.isLoading = true;
    this.userService.getUserById(this.userId).subscribe({
      next: (user) => {
        this.userForm = { ...user };
        if (this.userForm.roles && this.userForm.roles.length > 1) {
          this.userForm.roles = [this.userForm.roles[0]];
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement de l\'utilisateur:', err);
        this.errorMessage = 'Erreur lors du chargement de l\'utilisateur';
        this.isLoading = false;
      }
    });
  }

  isValidEmail(email: string): boolean {
    if (!email || email.trim() === '') return true;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email.trim());
  }

  selectRole(role: string): void {
    this.userForm.roles = [role];
  }

  hasRole(role: string): boolean {
    return this.userForm.roles?.includes(role) || false;
  }

  togglePasswordVisibility(field: 'password' | 'confirm'): void {
    if (field === 'password') {
      this.showPassword = !this.showPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  saveUser(form: any): void {
    if (form.invalid) {
      Object.keys(form.controls).forEach(key => {
        form.controls[key].markAsTouched();
      });
      this.errorMessage = 'Veuillez corriger les erreurs dans le formulaire';
      return;
    }

    if (!this.isValidEmail(this.userForm.email)) {
      this.errorMessage = 'Veuillez entrer une adresse email valide (exemple: nom@domaine.com)';
      form.controls['email']?.markAsTouched();
      form.controls['email']?.setErrors({ 'invalidEmail': true });
      return;
    }

    if (!this.userForm.roles || this.userForm.roles.length !== 1) {
      this.errorMessage = 'Veuillez sélectionner exactement un rôle (ADMIN ou EMPLOYE)';
      return;
    }

    if (!this.isEditMode) {
      if (!this.password || this.password.length < 6) {
        this.errorMessage = 'Le mot de passe doit contenir au moins 6 caractères';
        return;
      }
      if (this.password !== this.confirmPassword) {
        this.errorMessage = 'Les mots de passe ne correspondent pas';
        return;
      }
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.isEditMode && this.userId) {
      if (!this.userForm.username || !this.userForm.username.trim()) {
        this.errorMessage = 'Le nom d\'utilisateur est requis';
        this.isLoading = false;
        return;
      }
      
      if (!this.userForm.email || !this.userForm.email.trim()) {
        this.errorMessage = 'L\'email est requis';
        this.isLoading = false;
        return;
      }
      
      if (!this.userForm.roles || this.userForm.roles.length !== 1) {
        this.errorMessage = 'Veuillez sélectionner exactement un rôle';
        this.isLoading = false;
        return;
      }
      
      const updateData: UserDTO = {
        username: this.userForm.username.trim(),
        email: this.userForm.email.trim(),
        roles: this.userForm.roles
      };
      
      console.log('Envoi des données de mise à jour:', updateData);
      this.userService.updateUser(this.userId, updateData).subscribe({
        next: () => {
          this.successMessage = 'Utilisateur modifié avec succès';
          setTimeout(() => {
            this.router.navigate(['/users']);
          }, 1500);
        },
        error: (err) => {
          console.error('Erreur complète:', err);
          console.error('Status:', err.status);
          console.error('Error object:', JSON.stringify(err.error, null, 2));
          this.isLoading = false;
          
          let errorMsg = 'Erreur lors de la modification de l\'utilisateur';
          
          if (err.error) {
            if (typeof err.error === 'string') {
              errorMsg = err.error;
            } else if (err.error.message) {
              errorMsg = err.error.message;
            } else if (err.error.error) {
              errorMsg = err.error.error;
            } else if (typeof err.error === 'object') {
              const errorObj = err.error;
              if (errorObj.message) {
                errorMsg = errorObj.message;
              } else if (errorObj.error) {
                errorMsg = errorObj.error;
              } else {
                errorMsg = 'Erreur lors de la modification. Veuillez vérifier vos données.';
              }
            }
          } else if (err.message) {
            errorMsg = err.message;
          }
          
          this.errorMessage = errorMsg;
        }
      });
    } else {
      this.userService.createUser(this.userForm, this.password).subscribe({
        next: () => {
          this.successMessage = 'Utilisateur créé avec succès';
          setTimeout(() => {
            this.router.navigate(['/users']);
          }, 1500);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || err.error || 'Erreur lors de la création de l\'utilisateur';
          this.isLoading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/users']);
  }
}


