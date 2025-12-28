import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { CompteService } from '../../../services/compte.service';
import { ClientService } from '../../../services/client.service';
import { ClientDTO } from '../../../models/client.model';

@Component({
  selector: 'app-compte-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './compte-form.component.html',
  styleUrls: ['./compte-form.component.css']
})
export class CompteFormComponent implements OnInit {
  compteType: 'courant' | 'epargne' = 'courant';
  compteForm: any = {
    idClient: null,
    soldeInitial: 0,
    decouvert: 0,
    tauxInteret: 0
  };
  clients: ClientDTO[] = [];
  errorMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private compteService: CompteService,
    private clientService: ClientService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const type = this.route.snapshot.paramMap.get('type');
    const clientId = this.route.snapshot.queryParamMap.get('clientId');
    
    if (type === 'courant' || type === 'epargne') {
      this.compteType = type;
      this.compteForm = {
        idClient: clientId ? +clientId : null,
        soldeInitial: 0,
        decouvert: type === 'courant' ? 1000 : 0,
        tauxInteret: type === 'epargne' ? 2.5 : 0
      };
    }
    this.loadClients();
  }

  loadClients(): void {
    this.clientService.getAllClients().subscribe({
      next: (data) => {
        this.clients = data;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des clients:', err);
        this.errorMessage = 'Erreur lors du chargement des clients';
      }
    });
  }

  saveCompte(form: any): void {
    if (form.invalid) {
      Object.keys(form.controls).forEach(key => {
        form.controls[key].markAsTouched();
      });
      this.errorMessage = 'Veuillez corriger les erreurs dans le formulaire';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.compteType === 'courant') {
      this.compteService.createCompteCourant(
        this.compteForm.idClient,
        this.compteForm.soldeInitial,
        this.compteForm.decouvert
      ).subscribe({
        next: () => {
          this.successMessage = 'Compte courant créé avec succès';
          const clientId = this.route.snapshot.queryParamMap.get('clientId');
          setTimeout(() => {
            if (clientId) {
              this.router.navigate(['/clients', clientId]);
            } else {
              this.router.navigate(['/comptes']);
            }
          }, 1500);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Erreur lors de la création du compte';
          this.isLoading = false;
        }
      });
    } else {
      this.compteService.createCompteEpargne(
        this.compteForm.idClient,
        this.compteForm.soldeInitial,
        this.compteForm.tauxInteret
      ).subscribe({
        next: () => {
          this.successMessage = 'Compte épargne créé avec succès';
          const clientId = this.route.snapshot.queryParamMap.get('clientId');
          setTimeout(() => {
            if (clientId) {
              this.router.navigate(['/clients', clientId]);
            } else {
              this.router.navigate(['/comptes']);
            }
          }, 1500);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Erreur lors de la création du compte';
          this.isLoading = false;
        }
      });
    }
  }

  cancel(): void {
    const clientId = this.route.snapshot.queryParamMap.get('clientId');
    if (clientId) {
      this.router.navigate(['/clients', clientId]);
    } else {
      this.router.navigate(['/comptes']);
    }
  }
}









