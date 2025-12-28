import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ClientDTO } from '../models/client.model';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private readonly endpoint = '/clients';

  constructor(private apiService: ApiService) {}

  getAllClients(): Observable<ClientDTO[]> {
    return this.apiService.get<ClientDTO[]>(this.endpoint);
  }

  getClientById(id: number): Observable<ClientDTO> {
    return this.apiService.get<ClientDTO>(`${this.endpoint}/${id}`);
  }

  createClient(client: ClientDTO): Observable<ClientDTO> {
    return this.apiService.post<ClientDTO>(this.endpoint, client);
  }

  updateClient(id: number, client: ClientDTO): Observable<ClientDTO> {
    return this.apiService.put<ClientDTO>(`${this.endpoint}/${id}`, client);
  }

  deleteClient(id: number): Observable<void> {
    return this.apiService.delete<void>(`${this.endpoint}/${id}`);
  }
}










