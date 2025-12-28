import { CompteBancaire } from './compte.model';

export interface Client {
  id?: number;
  nom: string;
  email: string;
  comptes?: CompteBancaire[];
}

export interface ClientDTO {
  id?: number;
  nom: string;
  email: string;
}










