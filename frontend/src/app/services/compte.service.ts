import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { CompteBancaireDTO, HistoriqueCompteDTO, OperationDTO } from '../models/compte.model';

@Injectable({
  providedIn: 'root'
})
export class CompteService {
  private readonly endpoint = '/comptes';

  constructor(private apiService: ApiService) {}

  getAllComptes(): Observable<CompteBancaireDTO[]> {
    return this.apiService.get<CompteBancaireDTO[]>(this.endpoint);
  }

  getCompteById(id: string): Observable<CompteBancaireDTO> {
    return this.apiService.get<CompteBancaireDTO>(`${this.endpoint}/${id}`);
  }

  createCompteCourant(idClient: number, soldeInitial: number, decouvert: number): Observable<CompteBancaireDTO> {
    const params = `idClient=${idClient}&soldeInitial=${soldeInitial}&decouvert=${decouvert}`;
    return this.apiService.post<CompteBancaireDTO>(`${this.endpoint}/courant?${params}`, {});
  }

  createCompteEpargne(idClient: number, soldeInitial: number, tauxInteret: number): Observable<CompteBancaireDTO> {
    const params = `idClient=${idClient}&soldeInitial=${soldeInitial}&tauxInteret=${tauxInteret}`;
    return this.apiService.post<CompteBancaireDTO>(`${this.endpoint}/epargne?${params}`, {});
  }

  crediter(id: string, montant: number): Observable<any> {
    const params = `montant=${montant}`;
    return this.apiService.post<any>(`${this.endpoint}/${id}/crediter?${params}`, {});
  }

  debiter(id: string, montant: number): Observable<any> {
    const params = `montant=${montant}`;
    return this.apiService.post<any>(`${this.endpoint}/${id}/debiter?${params}`, {});
  }

  virement(idCompteSource: string, idCompteDestination: string, montant: number): Observable<any> {
    const params = `idCompteSource=${idCompteSource}&idCompteDestination=${idCompteDestination}&montant=${montant}`;
    return this.apiService.post<any>(`${this.endpoint}/virement?${params}`, {});
  }

  getOperations(id: string): Observable<OperationDTO[]> {
    return this.apiService.get<OperationDTO[]>(`${this.endpoint}/${id}/operations`);
  }

  getHistorique(id: string, page: number = 0, taille: number = 5): Observable<HistoriqueCompteDTO> {
    const params = `page=${page}&taille=${taille}`;
    return this.apiService.get<HistoriqueCompteDTO>(`${this.endpoint}/${id}/pageOperation?${params}`);
  }

  activerCompte(id: string): Observable<CompteBancaireDTO> {
    return this.apiService.put<CompteBancaireDTO>(`${this.endpoint}/${id}/activer`, {});
  }

  suspendreCompte(id: string): Observable<CompteBancaireDTO> {
    return this.apiService.put<CompteBancaireDTO>(`${this.endpoint}/${id}/suspendre`, {});
  }
}











