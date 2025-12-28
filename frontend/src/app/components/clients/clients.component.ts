import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { ClientService } from '../../services/client.service';
import { ClientDTO } from '../../models/client.model';
import { CompteService } from '../../services/compte.service';
import { CompteBancaireDTO } from '../../models/compte.model';
import { RoleService } from '../../services/role.service';
import { ExportService } from '../../services/export.service';
import { ConfirmService } from '../../services/confirm.service';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.css']
})
export class ClientsComponent implements OnInit, OnDestroy {
  clients: ClientDTO[] = [];
  filteredClients: ClientDTO[] = [];
  comptes: CompteBancaireDTO[] = [];
  clientComptesCount: Map<number, number> = new Map();
  searchTerm: string = '';
  isLoading: boolean = true;
  errorMessage: string = '';
  successMessage: string = '';
  private routerSubscription?: Subscription;

  constructor(
    private clientService: ClientService,
    private compteService: CompteService,
    private router: Router,
    public roleService: RoleService,
    private exportService: ExportService,
    private confirmService: ConfirmService
  ) {}

  ngOnInit(): void {
    this.loadClients();
    this.loadComptes();
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        if (event.url === '/clients') {
          this.loadClients();
          this.loadComptes();
        }
      });
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }

  loadClients(): void {
    this.isLoading = true;
    this.clientService.getAllClients().subscribe({
      next: (data) => {
        this.clients = data;
        this.filteredClients = data;
        this.updateComptesCount();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des clients:', err);
        this.errorMessage = 'Erreur lors du chargement des clients';
        this.isLoading = false;
      }
    });
  }

  loadComptes(): void {
    this.compteService.getAllComptes().subscribe({
      next: (data) => {
        this.comptes = data;
        this.updateComptesCount();
      },
      error: (err) => {
        console.error('Erreur lors du chargement des comptes:', err);
      }
    });
  }

  updateComptesCount(): void {
    this.clientComptesCount.clear();
    this.comptes.forEach(compte => {
      if (compte.clientDTO?.id) {
        const currentCount = this.clientComptesCount.get(compte.clientDTO.id) || 0;
        this.clientComptesCount.set(compte.clientDTO.id, currentCount + 1);
      }
    });
  }

  getComptesCount(clientId: number | undefined): number {
    if (!clientId) return 0;
    return this.clientComptesCount.get(clientId) || 0;
  }

  viewClientComptes(clientId: number | undefined): void {
    if (!clientId) return;
    this.router.navigate(['/comptes'], { queryParams: { clientId: clientId } });
  }

  searchClients(): void {
    if (!this.searchTerm.trim()) {
      this.filteredClients = this.clients;
      return;
    }
    const term = this.searchTerm.toLowerCase();
    this.filteredClients = this.clients.filter(
      client =>
        client.nom?.toLowerCase().includes(term) ||
        client.email?.toLowerCase().includes(term)
    );
  }

  openAddModal(): void {
    this.router.navigate(['/clients/new']);
  }

  openEditModal(client: ClientDTO): void {
    this.router.navigate(['/clients/edit', client.id]);
  }

  viewClientDetails(id: number): void {
    this.router.navigate(['/clients', id]);
  }

  async deleteClient(id: number): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: 'Supprimer le client',
      message: 'Êtes-vous sûr de vouloir supprimer ce client ? Cette action est irréversible.',
      confirmText: 'Supprimer',
      cancelText: 'Annuler',
      type: 'danger'
    });
    
    if (!confirmed) {
      return;
    }
    
    this.clientService.deleteClient(id).subscribe({
      next: () => {
        this.loadClients();
        this.successMessage = 'Client supprimé avec succès';
        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Erreur lors de la suppression du client';
        setTimeout(() => {
          this.errorMessage = '';
        }, 3000);
      }
    });
  }

  exportToCSV(): void {
    const dataToExport = this.filteredClients.length > 0 ? this.filteredClients : this.clients;
    const headers = {
      'id': 'ID',
      'nom': 'Nom',
      'email': 'Email'
    };
    this.exportService.exportToCSV(dataToExport, 'clients', headers);
    this.successMessage = 'Export CSV réussi';
    setTimeout(() => {
      this.successMessage = '';
    }, 3000);
  }
}




