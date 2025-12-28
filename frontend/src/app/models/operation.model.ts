export enum TypeOperation {
  CREDIT = 'CREDIT',
  DEBIT = 'DEBIT'
}

export interface Operation {
  id?: number;
  dateOp?: string;
  montant: number;
  type: TypeOperation;
  compteBancaire?: any;
}

export interface OperationDTO {
  id?: number;
  dateOp?: string;
  montant: number;
  type: string;
}

export interface HistoriqueCompteDTO {
  id: string; // UUID string
  solde: number;
  pageCourante: number;
  taillePages: number;
  totalPages: number;
  operationsDTOS: OperationDTO[];
}











