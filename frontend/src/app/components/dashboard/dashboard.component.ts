import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { AuthService } from '../../services/auth.service';
import { ClientService } from '../../services/client.service';
import { CompteService } from '../../services/compte.service';
import { RoleService } from '../../services/role.service';
import { ClientDTO } from '../../models/client.model';
import { CompteBancaireDTO } from '../../models/compte.model';
import { OperationDTO } from '../../models/operation.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  username: string | null = '';
  totalClients: number = 0;
  totalComptes: number = 0;
  totalSolde: number = 0;
  isLoading: boolean = true;

  clients: ClientDTO[] = [];
  comptes: CompteBancaireDTO[] = [];
  operations: OperationDTO[] = [];

  public pieChartOptions: ChartConfiguration<'pie'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
      title: {
        display: true,
        text: 'Répartition des Types de Comptes',
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    }
  };
  public pieChartData: ChartData<'pie', number[], string | string[]> = {
    labels: ['Comptes Courants', 'Comptes Épargne'],
    datasets: [{
      data: [0, 0],
      backgroundColor: ['#34d399', '#22c55e'],
      hoverBackgroundColor: ['#10b981', '#059669']
    }]
  };
  public pieChartType: 'pie' = 'pie';

  public barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: 'Soldes par Client',
        font: {
          size: 16,
          weight: 'bold'
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.parsed.y;
            return value !== null && value !== undefined ? `${value.toFixed(2)} DH` : '0.00 DH';
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return value + ' DH';
          }
        }
      }
    }
  };
  public barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [{
      label: 'Solde Total',
      data: [],
      backgroundColor: '#22c55e',
      hoverBackgroundColor: '#16a34a'
    }]
  };
  public barChartType: 'bar' = 'bar';

  public lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      },
      title: {
        display: true,
        text: 'Évolution des Opérations (7 derniers jours)',
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return value + ' DH';
          }
        }
      }
    }
  };
  public lineChartData: ChartData<'line'> = {
    labels: [],
    datasets: [
      {
        label: 'Crédits',
        data: [],
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34, 197, 94, 0.15)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Débits',
        data: [],
        borderColor: '#d4a5a5',
        backgroundColor: 'rgba(245, 181, 181, 0.15)',
        tension: 0.4,
        fill: true
      }
    ]
  };
  public lineChartType: 'line' = 'line';

  public barChart2Options: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      },
      title: {
        display: true,
        text: 'Total Crédits vs Débits',
        font: {
          size: 16,
          weight: 'bold'
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.parsed.y;
            return value !== null && value !== undefined 
              ? `${context.dataset.label}: ${value.toFixed(2)} DH`
              : `${context.dataset.label}: 0.00 DH`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return value + ' DH';
          }
        }
      }
    }
  };
  public barChart2Data: ChartData<'bar'> = {
    labels: ['Opérations'],
    datasets: [
      {
        label: 'Crédits',
        data: [0],
        backgroundColor: '#a8d5ba',
        hoverBackgroundColor: '#7fb896'
      },
      {
        label: 'Débits',
        data: [0],
        backgroundColor: '#f5b5b5',
        hoverBackgroundColor: '#e8a5a5'
      }
    ]
  };
  public barChart2Type: 'bar' = 'bar';

  constructor(
    private authService: AuthService,
    private clientService: ClientService,
    private compteService: CompteService,
    public roleService: RoleService
  ) {
    this.username = this.authService.getUsername();
  }

  ngOnInit(): void {
    this.loadStatistics();
  }

  loadStatistics(): void {
    this.isLoading = true;

    this.clientService.getAllClients().subscribe({
      next: (clients: ClientDTO[]) => {
        this.clients = clients;
        this.totalClients = clients.length;
        this.loadComptes();
      },
      error: (err) => {
        console.error('Erreur lors du chargement des clients:', err);
        this.isLoading = false;
      }
    });
  }

  loadComptes(): void {
    this.compteService.getAllComptes().subscribe({
      next: (comptes: CompteBancaireDTO[]) => {
        this.comptes = comptes;
        this.totalComptes = comptes.length;
        this.totalSolde = comptes.reduce((sum, compte) => sum + (compte.solde || 0), 0);
        this.updateCharts();
        this.loadOperations();
      },
      error: (err) => {
        console.error('Erreur lors du chargement des comptes:', err);
        this.isLoading = false;
      }
    });
  }

  loadOperations(): void {
    const operationPromises = this.comptes.map(compte => 
      this.compteService.getOperations(compte.id!).toPromise()
    );

    Promise.all(operationPromises).then(results => {
      this.operations = results.flat().filter(op => op != null) as OperationDTO[];
      this.updateOperationCharts();
      this.isLoading = false;
    }).catch(err => {
      console.error('Erreur lors du chargement des opérations:', err);
      this.isLoading = false;
    });
  }

  updateCharts(): void {
    const comptesCourants = this.comptes.filter(c => 
      c.type?.includes('Courant') || c.decouvert !== undefined
    ).length;
    const comptesEpargne = this.comptes.filter(c => 
      c.type?.includes('Epargne') || c.tauxInteret !== undefined
    ).length;

    this.pieChartData = {
      ...this.pieChartData,
      datasets: [{
        data: [comptesCourants, comptesEpargne],
        backgroundColor: ['#a8c5d8', '#a8d5ba'],
        hoverBackgroundColor: ['#7fa8c0', '#7fb896']
      }]
    };

    const soldeParClient = new Map<number, number>();
    
    this.comptes.forEach(compte => {
      const clientId = compte.clientDTO?.id;
      if (clientId) {
        const soldeActuel = soldeParClient.get(clientId) || 0;
        soldeParClient.set(clientId, soldeActuel + (compte.solde || 0));
      }
    });

    const topClients = Array.from(soldeParClient.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    const clientLabels = topClients.map(([clientId]) => {
      const client = this.clients.find(c => c.id === clientId);
      return client?.nom || `Client #${clientId}`;
    });
    const soldes = topClients.map(([, solde]) => solde);

    this.barChartData = {
      labels: clientLabels,
      datasets: [{
        label: 'Solde Total',
        data: soldes,
        backgroundColor: '#8b9dc3',
        hoverBackgroundColor: '#7a8db3'
      }]
    };
  }

  updateOperationCharts(): void {
    const totalCredits = this.operations
      .filter(op => op.type === 'CREDIT')
      .reduce((sum, op) => sum + (op.montant || 0), 0);
    
    const totalDebits = this.operations
      .filter(op => op.type === 'DEBIT')
      .reduce((sum, op) => sum + (op.montant || 0), 0);

    this.barChart2Data = {
      labels: ['Opérations'],
      datasets: [
        {
          label: 'Crédits',
          data: [totalCredits],
          backgroundColor: '#22c55e',
          hoverBackgroundColor: '#16a34a'
        },
        {
          label: 'Débits',
          data: [totalDebits],
          backgroundColor: '#f5b5b5',
          hoverBackgroundColor: '#dc2626'
        }
      ]
    };

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
    });

    const creditsParJour = new Array(7).fill(0);
    const debitsParJour = new Array(7).fill(0);

    this.operations.forEach(op => {
      if (!op.dateOp) return;
      
      const opDate = new Date(op.dateOp);
      const today = new Date();
      const joursDepuis = Math.floor((today.getTime() - opDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (joursDepuis >= 0 && joursDepuis < 7) {
        const index = 6 - joursDepuis;
        if (op.type === 'CREDIT') {
          creditsParJour[index] += op.montant || 0;
        } else if (op.type === 'DEBIT') {
          debitsParJour[index] += op.montant || 0;
        }
      }
    });

    this.lineChartData = {
      labels: last7Days,
      datasets: [
        {
          label: 'Crédits',
          data: creditsParJour,
          borderColor: '#22c55e',
          backgroundColor: 'rgba(34, 197, 94, 0.15)',
          tension: 0.4,
          fill: true
        },
        {
          label: 'Débits',
          data: debitsParJour,
          borderColor: '#d4a5a5',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    };
  }

  logout(): void {
    this.authService.logout();
  }
}



