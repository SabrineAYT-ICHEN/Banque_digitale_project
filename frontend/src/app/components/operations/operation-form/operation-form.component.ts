import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { CompteService } from '../../../services/compte.service';
import { CompteBancaireDTO } from '../../../models/compte.model';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-operation-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './operation-form.component.html',
  styleUrls: ['./operation-form.component.css']
})
export class OperationFormComponent implements OnInit {
  compteId: string | null = null;
  operationType: 'credit' | 'debit' | 'virement' = 'credit';
  compte: CompteBancaireDTO | null = null;
  comptes: CompteBancaireDTO[] = [];
  operationForm: any = {
    montant: 0,
    idCompteSource: null,
    idCompteDestination: null
  };
  isLoading: boolean = false;

  constructor(
    private compteService: CompteService,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    const type = this.route.snapshot.paramMap.get('type');
    
    if (id) {
      this.compteId = id;
      this.operationForm.idCompteSource = id;
    }
    
    if (type === 'credit' || type === 'debit' || type === 'virement') {
      this.operationType = type;
    }

    if (this.compteId) {
      this.loadCompte();
    }
    this.loadAllComptes();
  }

  loadCompte(): void {
    if (!this.compteId) return;
    this.isLoading = true;
    this.compteService.getCompteById(this.compteId).subscribe({
      next: (data) => {
        this.compte = data;
        this.operationForm.idCompteSource = data.id;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement du compte:', err);
        this.notificationService.error('Erreur lors du chargement du compte');
        this.isLoading = false;
      }
    });
  }

  loadAllComptes(): void {
    this.compteService.getAllComptes().subscribe({
      next: (data) => {
        this.comptes = data;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des comptes:', err);
      }
    });
  }

  executeOperation(form: any): void {
    if (form.invalid) {
      Object.keys(form.controls).forEach(key => {
        form.controls[key].markAsTouched();
      });
      this.notificationService.error('Veuillez corriger les erreurs dans le formulaire');
      return;
    }

    if (!this.operationForm.montant || this.operationForm.montant <= 0) {
      this.notificationService.error('Le montant doit être positif');
      return;
    }

    this.isLoading = true;

    if (this.operationType === 'virement') {
      if (!this.operationForm.idCompteSource || !this.operationForm.idCompteDestination) {
        this.notificationService.error('Veuillez sélectionner les comptes source et destination');
        this.isLoading = false;
        return;
      }
      if (this.operationForm.idCompteSource === this.operationForm.idCompteDestination) {
        this.notificationService.error('Les comptes source et destination doivent être différents');
        this.isLoading = false;
        return;
      }
      
      this.compteService.virement(
        this.operationForm.idCompteSource,
        this.operationForm.idCompteDestination,
        this.operationForm.montant
      ).subscribe({
        next: () => {
          this.notificationService.success('Virement effectué avec succès');
          const compteId = this.compteId || this.operationForm.idCompteSource;
          setTimeout(() => {
            this.router.navigate(['/operations', compteId]);
          }, 1500);
        },
        error: (err) => {
          console.error('Erreur lors du virement:', err);
          let errorMsg = 'Erreur lors du virement. Vérifiez les comptes et le solde.';
          if (err.error && err.error.message) {
            errorMsg = err.error.message;
          } else if (err.message && !err.message.includes('Http failure')) {
            errorMsg = err.message;
          }
          this.notificationService.error(errorMsg);
          this.isLoading = false;
        }
      });
    } else if (this.operationType === 'credit') {
      const compteId = this.compteId || this.operationForm.idCompteSource;
      if (!compteId) {
        this.notificationService.error('Compte non spécifié');
        this.isLoading = false;
        return;
      }
      this.compteService.crediter(compteId, this.operationForm.montant).subscribe({
        next: () => {
          this.notificationService.success('Crédit effectué avec succès');
          setTimeout(() => {
            this.router.navigate(['/operations', compteId]).then(() => {
              window.location.reload();
            });
          }, 1500);
        },
        error: (err) => {
          console.error('Erreur lors du crédit:', err);
          let errorMsg = 'Erreur lors du crédit.';
          if (err.error && err.error.message) {
            errorMsg = err.error.message;
          } else if (err.message && !err.message.includes('Http failure')) {
            errorMsg = err.message;
          }
          this.notificationService.error(errorMsg);
          this.isLoading = false;
        }
      });
    } else if (this.operationType === 'debit') {
      const compteId = this.compteId || this.operationForm.idCompteSource;
      if (!compteId) {
        this.notificationService.error('Compte non spécifié');
        this.isLoading = false;
        return;
      }
      this.compteService.debiter(compteId, this.operationForm.montant).subscribe({
        next: () => {
          this.notificationService.success('Débit effectué avec succès');
          setTimeout(() => {
            this.router.navigate(['/operations', compteId]);
          }, 1500);
        },
        error: (err) => {
          console.error('Erreur lors du débit:', err);
          let errorMsg = 'Erreur lors du débit. Vérifiez que le solde est suffisant.';
          if (err.error && err.error.message) {
            errorMsg = err.error.message;
          } else if (err.status === 403) {
            errorMsg = 'Solde insuffisant pour effectuer cette opération.';
          } else if (err.message && !err.message.includes('Http failure')) {
            errorMsg = err.message;
          }
          this.notificationService.error(errorMsg);
          this.isLoading = false;
        }
      });
    }
  }

  cancel(): void {
    const compteId = this.compteId || this.operationForm.idCompteSource;
    if (compteId) {
      this.router.navigate(['/operations', compteId]);
    } else {
      this.router.navigate(['/comptes']);
    }
  }

  getOperationTitle(): string {
    switch (this.operationType) {
      case 'credit':
        return 'Créditer le compte';
      case 'debit':
        return 'Débiter le compte';
      case 'virement':
        return 'Effectuer un virement';
      default:
        return 'Opération';
    }
  }
}

