import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { ClientService } from '../../../services/client.service';
import { ClientDTO } from '../../../models/client.model';

@Component({
  selector: 'app-client-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './client-form.component.html',
  styleUrls: ['./client-form.component.css']
})
export class ClientFormComponent implements OnInit {
  clientForm: ClientDTO = { nom: '', email: '' };
  errorMessage: string = '';
  successMessage: string = '';
  isEditMode: boolean = false;
  clientId: number | null = null;
  isLoading: boolean = false;

  constructor(
    private clientService: ClientService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.clientId = +id;
      this.loadClient();
    }
  }

  loadClient(): void {
    if (!this.clientId) return;
    this.isLoading = true;
    this.clientService.getAllClients().subscribe({
      next: (clients) => {
        const client = clients.find(c => c.id === this.clientId);
        if (client) {
          this.clientForm = { ...client };
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement du client:', err);
        this.errorMessage = 'Erreur lors du chargement du client';
        this.isLoading = false;
      }
    });
  }

  isValidEmail(email: string): boolean {
    if (!email || email.trim() === '') return true; // Laisser required gérer les champs vides
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email.trim());
  }

  saveClient(form: any): void {
    if (form.invalid) {
      Object.keys(form.controls).forEach(key => {
        form.controls[key].markAsTouched();
      });
      this.errorMessage = 'Veuillez corriger les erreurs dans le formulaire';
      return;
    }

    if (!this.isValidEmail(this.clientForm.email)) {
      this.errorMessage = 'Veuillez entrer une adresse email valide (exemple: nom&#64;domaine.com)';
      form.controls['email']?.markAsTouched();
      form.controls['email']?.setErrors({ 'invalidEmail': true });
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.isEditMode && this.clientId) {
      this.clientService.updateClient(this.clientId, this.clientForm).subscribe({
        next: () => {
          this.successMessage = 'Client modifié avec succès';
          setTimeout(() => {
            if (this.clientId) {
              this.router.navigate(['/clients', this.clientId]);
            } else {
              this.router.navigate(['/clients']);
            }
          }, 1500);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Erreur lors de la modification du client';
          this.isLoading = false;
        }
      });
    } else {
      this.clientService.createClient(this.clientForm).subscribe({
        next: () => {
          this.successMessage = 'Client créé avec succès';
          setTimeout(() => {
            this.router.navigate(['/clients']);
          }, 1500);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Erreur lors de la création du client';
          this.isLoading = false;
        }
      });
    }
  }

  cancel(): void {
    if (this.isEditMode && this.clientId) {
      this.router.navigate(['/clients', this.clientId]);
    } else {
      this.router.navigate(['/clients']);
    }
  }
}







