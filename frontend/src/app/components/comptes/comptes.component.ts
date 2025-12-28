import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, NavigationEnd, ActivatedRoute } from '@angular/router';
import { CompteService } from '../../services/compte.service';
import { CompteBancaireDTO } from '../../models/compte.model';
import { RoleService } from '../../services/role.service';
import { ExportService } from '../../services/export.service';
import { ConfirmService } from '../../services/confirm.service';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-comptes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './comptes.component.html',
  styleUrls: ['./comptes.component.css']
})
export class ComptesComponent implements OnInit, OnDestroy {
  comptes: CompteBancaireDTO[] = [];
  filteredComptes: CompteBancaireDTO[] = [];
  searchTerm: string = '';
  isLoading: boolean = true;
  errorMessage: string = '';
  successMessage: string = '';
  viewMode: 'cards' | 'list' = 'cards';
  private routerSubscription?: Subscription;

  constructor(
    private compteService: CompteService,
    private router: Router,
    private route: ActivatedRoute,
    public roleService: RoleService,
    private exportService: ExportService,
    private confirmService: ConfirmService
  ) {}

  ngOnInit(): void {
    this.loadComptes();
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        if (event.url.startsWith('/comptes')) {
          this.loadComptes();
        }
      });
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }

  loadComptes(): void {
    this.isLoading = true;
    this.compteService.getAllComptes().subscribe({
      next: (data) => {
        this.comptes = data;
        this.route.queryParams.subscribe(params => {
          const clientId = params['clientId'];
            if (clientId) {
            const id = parseInt(clientId, 10);
            this.filteredComptes = data.filter(c => c.clientDTO?.id === id);
            this.searchTerm = '';
          } else {
            this.filteredComptes = data;
          }
        });
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des comptes:', err);
        this.errorMessage = 'Erreur lors du chargement des comptes';
        this.isLoading = false;
      }
    });
  }

  searchComptes(): void {
    this.route.queryParams.subscribe(params => {
      const clientId = params['clientId'];
      let baseComptes = this.comptes;
      
      if (clientId) {
        const id = parseInt(clientId, 10);
        baseComptes = this.comptes.filter(c => c.clientDTO?.id === id);
      }
      
      if (!this.searchTerm.trim()) {
        this.filteredComptes = baseComptes;
        return;
      }
      
      const term = this.searchTerm.toLowerCase();
      this.filteredComptes = baseComptes.filter(
        compte =>
          compte.id?.toString().includes(term) ||
          compte.clientDTO?.nom?.toLowerCase().includes(term) ||
          compte.clientDTO?.email?.toLowerCase().includes(term) ||
          compte.type?.toLowerCase().includes(term)
      );
    });
  }

  openAddModal(type: 'courant' | 'epargne'): void {
    this.router.navigate(['/comptes/new', type]);
  }

  getTypeLabel(type: string | undefined): string {
    if (type?.includes('Courant')) return 'Compte Courant';
    if (type?.includes('Epargne')) return 'Compte Épargne';
    return type || 'N/A';
  }

  getTypeClass(type: string | undefined): string {
    if (type?.includes('Courant')) return 'courant';
    if (type?.includes('Epargne')) return 'epargne';
    return '';
  }

  getStatutLabel(statut: string | undefined): string {
    if (!statut) return 'CREATED';
    switch (statut.toUpperCase()) {
      case 'CREATED': return 'CREATED';
      case 'ACTIVATED': return 'ACTIVATED';
      case 'SUSPENDED': return 'SUSPENDED';
      default: return statut;
    }
  }

  getStatutClass(statut: string | undefined): string {
    if (!statut) return 'CREATED';
    switch (statut.toUpperCase()) {
      case 'CREATED': return 'CREATED';
      case 'ACTIVATED': return 'ACTIVATED';
      case 'SUSPENDED': return 'SUSPENDED';
      default: return 'CREATED';
    }
  }

  async activerCompte(id: string): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: 'Activer le compte',
      message: 'Êtes-vous sûr de vouloir activer ce compte ?',
      confirmText: 'Activer',
      cancelText: 'Annuler',
      type: 'info'
    });
    
    if (!confirmed) {
      return;
    }
    
    this.isLoading = true;
    this.compteService.activerCompte(id).subscribe({
      next: () => {
        this.loadComptes();
        this.successMessage = 'Compte activé avec succès';
        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },
      error: (err) => {
        console.error('Erreur lors de l\'activation du compte:', err);
        this.errorMessage = err.error?.message || 'Erreur lors de l\'activation du compte';
        this.isLoading = false;
        setTimeout(() => {
          this.errorMessage = '';
        }, 3000);
      }
    });
  }

  async suspendreCompte(id: string): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: 'Suspendre le compte',
      message: 'Êtes-vous sûr de vouloir suspendre ce compte ?',
      confirmText: 'Suspendre',
      cancelText: 'Annuler',
      type: 'warning'
    });
    
    if (!confirmed) {
      return;
    }
    
    this.isLoading = true;
    this.compteService.suspendreCompte(id).subscribe({
      next: () => {
        this.loadComptes();
        this.successMessage = 'Compte suspendu avec succès';
        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },
      error: (err) => {
        console.error('Erreur lors de la suspension du compte:', err);
        this.errorMessage = err.error?.message || 'Erreur lors de la suspension du compte';
        this.isLoading = false;
        setTimeout(() => {
          this.errorMessage = '';
        }, 3000);
      }
    });
  }

  toggleViewMode(): void {
    this.viewMode = this.viewMode === 'cards' ? 'list' : 'cards';
  }

  exportToCSV(): void {
    const dataToExport = this.filteredComptes.length > 0 ? this.filteredComptes : this.comptes;
    
    const exportData = dataToExport.map(compte => ({
      id: compte.id || '',
      type: this.getTypeLabel(compte.type),
      clientNom: compte.clientDTO?.nom || 'N/A',
      clientEmail: compte.clientDTO?.email || 'N/A',
      solde: compte.solde || 0,
      devise: compte.devise || 'DH',
      statut: this.getStatutLabel(compte.statut),
      decouvert: compte.decouvert ?? '',
      tauxInteret: compte.tauxInteret ?? '',
      dateCreation: compte.dateCreation || ''
    }));

    const headers = {
      'id': 'ID',
      'type': 'Type',
      'clientNom': 'Client',
      'clientEmail': 'Email Client',
      'solde': 'Solde',
      'devise': 'Devise',
      'statut': 'Statut',
      'decouvert': 'Découvert Autorisé',
      'tauxInteret': 'Taux d\'Intérêt (%)',
      'dateCreation': 'Date de Création'
    };

    this.exportService.exportToCSV(exportData, 'comptes', headers);
    this.successMessage = 'Export CSV réussi';
    setTimeout(() => {
      this.successMessage = '';
    }, 3000);
  }
}








