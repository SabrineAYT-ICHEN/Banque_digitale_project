import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CompteService } from '../../services/compte.service';
import { HistoriqueCompteDTO, OperationDTO, CompteBancaireDTO } from '../../models/compte.model';

@Component({
  selector: 'app-historique',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './historique.component.html',
  styleUrls: ['./historique.component.css']
})
export class HistoriqueComponent implements OnInit {
  compteId: string | null = null;
  compte: CompteBancaireDTO | null = null;
  historique: HistoriqueCompteDTO | null = null;
  currentPage: number = 0;
  pageSize: number = 5;
  isLoading: boolean = true;
  errorMessage: string = '';

  constructor(
    private compteService: CompteService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.compteId = id;
        this.loadHistorique();
      }
    });
  }

  loadHistorique(): void {
    if (!this.compteId) return;
    this.isLoading = true;
    this.compteService.getHistorique(this.compteId, this.currentPage, this.pageSize).subscribe({
      next: (data) => {
        this.historique = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement de l\'historique:', err);
        this.errorMessage = 'Erreur lors du chargement de l\'historique';
        this.isLoading = false;
      }
    });
    this.compteService.getCompteById(this.compteId).subscribe({
      next: (data) => {
        this.compte = data;
      },
      error: (err) => {
        console.error('Erreur lors du chargement du compte:', err);
      }
    });
  }

  goBack(): void {
    if (this.compte && this.compte.clientDTO?.id) {
      this.router.navigate(['/clients', this.compte.clientDTO.id]);
    } else if (this.compteId) {
      this.router.navigate(['/operations', this.compteId]);
    } else {
      this.router.navigate(['/comptes']);
    }
  }

  goToPage(page: number): void {
    if (page >= 0 && page < (this.historique?.totalPages || 0)) {
      this.currentPage = page;
      this.loadHistorique();
    }
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadHistorique();
    }
  }

  nextPage(): void {
    if (this.historique && this.currentPage < this.historique.totalPages - 1) {
      this.currentPage++;
      this.loadHistorique();
    }
  }

  getOperationClass(type: string): string {
    return type === 'CREDIT' ? 'operation-credit' : 'operation-debit';
  }

  getOperationIcon(type: string): string {
    return type === 'CREDIT' ? 'bi-arrow-down-circle-fill' : 'bi-arrow-up-circle-fill';
  }
}











