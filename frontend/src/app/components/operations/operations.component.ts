import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CompteService } from '../../services/compte.service';
import { RoleService } from '../../services/role.service';
import { CompteBancaireDTO } from '../../models/compte.model';

@Component({
  selector: 'app-operations',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './operations.component.html',
  styleUrls: ['./operations.component.css']
})
export class OperationsComponent implements OnInit {
  compteId: string | null = null;
  compte: CompteBancaireDTO | null = null;
  isLoading: boolean = false;

  constructor(
    private compteService: CompteService,
    private route: ActivatedRoute,
    private router: Router,
    public roleService: RoleService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.compteId = id;
        this.loadCompte();
      }
    });
  }

  loadCompte(): void {
    if (!this.compteId) return;
    this.isLoading = true;
    this.compteService.getCompteById(this.compteId).subscribe({
      next: (data) => {
        this.compte = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement du compte:', err);
        this.isLoading = false;
      }
    });
  }

  openModal(type: 'credit' | 'debit' | 'virement'): void {
    if (this.compteId) {
      this.router.navigate(['/operations', this.compteId, type]);
    }
  }

  goBack(): void {
    if (this.compte && this.compte.clientDTO?.id) {
      this.router.navigate(['/clients', this.compte.clientDTO.id]);
    } else {
      this.router.navigate(['/comptes']);
    }
  }
}









