import { ClientDTO } from './client.model';
import { OperationDTO, HistoriqueCompteDTO } from './operation.model';

export interface CompteBancaire {
  id?: string; // UUID string
  dateCreation?: string;
  solde: number;
  statut?: string;
  devise?: string;
  type?: string;
  clientDTO?: ClientDTO;
}

export interface CompteBancaireCourantDTO extends CompteBancaire {
  decouvert: number;
}

export interface CompteBancaireEpargneDTO extends CompteBancaire {
  tauxInteret: number;
}

export interface CompteBancaireDTO extends CompteBancaire {
  decouvert?: number;
  tauxInteret?: number;
}

export { OperationDTO, HistoriqueCompteDTO } from './operation.model';











