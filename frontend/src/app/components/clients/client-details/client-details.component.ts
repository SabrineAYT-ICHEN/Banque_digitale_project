import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule, NavigationEnd } from '@angular/router';
import { ClientService } from '../../../services/client.service';
import { CompteService } from '../../../services/compte.service';
import { RoleService } from '../../../services/role.service';
import { ClientDTO } from '../../../models/client.model';
import { CompteBancaireDTO } from '../../../models/compte.model';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-client-details',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './client-details.component.html',
  styleUrls: ['./client-details.component.css']
})
export class ClientDetailsComponent implements OnInit, OnDestroy {
  clientId: number | null = null;
  client: ClientDTO | null = null;
  comptes: CompteBancaireDTO[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  private routerSubscription?: Subscription;

  constructor(
    private clientService: ClientService,
    private compteService: CompteService,
    private router: Router,
    private route: ActivatedRoute,
    public roleService: RoleService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        const newId = +id;
        this.clientId = newId;
        this.loadClient();
        this.loadComptes();
      }
    });

    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        if (event.url.startsWith('/clients/') && !event.url.includes('/edit') && !event.url.includes('/new')) {
          const id = this.route.snapshot.paramMap.get('id');
          if (id && +id === this.clientId) {
            this.loadComptes();
          }
        }
      });
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }

  loadClient(): void {
    if (!this.clientId) return;
    this.isLoading = true;
    this.clientService.getClientById(this.clientId).subscribe({
      next: (data) => {
        this.client = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement du client:', err);
        this.errorMessage = 'Erreur lors du chargement du client';
        this.isLoading = false;
      }
    });
  }

  loadComptes(): void {
    this.compteService.getAllComptes().subscribe({
      next: (data) => {
        this.comptes = data.filter(compte => compte.clientDTO?.id === this.clientId);
      },
      error: (err) => {
        console.error('Erreur lors du chargement des comptes:', err);
      }
    });
  }

  openAddCompte(type: 'courant' | 'epargne'): void {
    if (this.clientId) {
      this.router.navigate(['/comptes/new', type], { queryParams: { clientId: this.clientId } });
    }
  }

  goToOperations(compteId: string): void {
    this.router.navigate(['/operations', compteId]);
  }

  goToHistorique(compteId: string): void {
    this.router.navigate(['/historique', compteId]);
  }

  goBack(): void {
    this.router.navigate(['/clients']);
  }

  editClient(): void {
    if (this.clientId) {
      this.router.navigate(['/clients/edit', this.clientId]);
    }
  }

  getTypeLabel(type: string | undefined, compte?: CompteBancaireDTO): string {
    // Vérifier d'abord le type explicite
    if (type) {
      if (type.includes('Courant') || type.includes('CompteCourant')) return 'Compte Courant';
      if (type.includes('Epargne') || type.includes('CompteEpargne')) return 'Compte Épargne';
    }
    // Fallback : déterminer le type en fonction des propriétés spécifiques
    if (compte) {
      if (compte.decouvert !== undefined && compte.decouvert !== null) {
        return 'Compte Courant';
      }
      if (compte.tauxInteret !== undefined && compte.tauxInteret !== null) {
        return 'Compte Épargne';
      }
    }
    return type || 'N/A';
  }

  getTypeClass(type: string | undefined, compte?: CompteBancaireDTO): string {
    if (type?.includes('Courant')) return 'courant';
    if (type?.includes('Epargne')) return 'epargne';
    if (compte) {
      if (compte.decouvert !== undefined && compte.decouvert !== null) {
        return 'courant';
      }
      if (compte.tauxInteret !== undefined && compte.tauxInteret !== null) {
        return 'epargne';
      }
    }
    return '';
  }

  getCompteType(compte: CompteBancaireDTO): string {
    // Vérifier d'abord si le type est défini et contient des informations utiles
    if (compte.type && (compte.type.includes('Courant') || compte.type.includes('Epargne') || compte.type.includes('Compte'))) {
      return this.getTypeLabel(compte.type, compte);
    }
    // Fallback : déterminer le type en fonction des propriétés spécifiques
    if (compte.decouvert !== undefined && compte.decouvert !== null) {
      return 'Compte Courant';
    }
    if (compte.tauxInteret !== undefined && compte.tauxInteret !== null) {
      return 'Compte Épargne';
    }
    // Si aucun indice n'est disponible, essayer de déterminer à partir du type brut
    if (compte.type) {
      return compte.type;
    }
    return 'Type inconnu';
  }

  getTotalSolde(): number {
    return this.comptes.reduce((total, compte) => total + (compte.solde || 0), 0);
  }
}









