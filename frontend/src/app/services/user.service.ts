import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface UserDTO {
  id?: number;
  username?: string;
  email: string;
  roles?: string[];
  active?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly endpoint = '/auth/users';

  constructor(private apiService: ApiService) {}

  getAllUsers(): Observable<UserDTO[]> {
    return this.apiService.get<UserDTO[]>(this.endpoint);
  }

  getUserById(id: number): Observable<UserDTO> {
    return this.apiService.get<UserDTO>(`${this.endpoint}/${id}`);
  }

  updateUser(id: number, user: UserDTO): Observable<UserDTO> {
    return this.apiService.put<UserDTO>(`${this.endpoint}/${id}`, user);
  }

  deleteUser(id: number): Observable<void> {
    return this.apiService.delete<void>(`${this.endpoint}/${id}`);
  }

  createUser(user: UserDTO, password: string): Observable<UserDTO> {
    const registerRequest = {
      username: user.username,
      email: user.email,
      password: password,
      roles: user.roles || []
    };
    return this.apiService.post<UserDTO>('/auth/register', registerRequest);
  }
}





