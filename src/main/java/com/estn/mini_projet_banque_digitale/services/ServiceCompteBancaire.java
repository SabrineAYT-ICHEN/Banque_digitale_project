package com.estn.mini_projet_banque_digitale.services;

import com.estn.mini_projet_banque_digitale.dto.*;
import com.estn.mini_projet_banque_digitale.exceptions.ClientNonTrouve;
import com.estn.mini_projet_banque_digitale.exceptions.CompteNonTrouve;
import com.estn.mini_projet_banque_digitale.exceptions.SoldeInsuffisant;

import java.util.List;

public interface ServiceCompteBancaire {

    ClientDTO enregistrerClient(ClientDTO clientDTO);

    CompteBancaireCourantDTO enregistrerCompteCourant(Long idClient, double soldeInitial, double decouvert ) throws ClientNonTrouve;
    CompteBancaireEpargneDTO enregistrerCompteEpargne(Long idClient, double soldeInitial, double tauxInteret ) throws ClientNonTrouve;
    List<ClientDTO> listClients();
    CompteBancaireDTO getCompte(String idCompte) throws CompteNonTrouve;
    void debiter(String idCompte, Double montant) throws CompteNonTrouve, SoldeInsuffisant;
    void crediter(String idCompte, Double montant) throws CompteNonTrouve;
    void tranferer(String idCompteSource, String idCompteDestination, Double montant) throws SoldeInsuffisant, CompteNonTrouve;

    List<CompteBancaireDTO> listCompteBancaires();

    ClientDTO getClient(Long id) throws ClientNonTrouve;

    ClientDTO updateClient(ClientDTO clientDTO) throws ClientNonTrouve;

    void deleteClient(Long id) throws ClientNonTrouve;

    List<OperationDTO> listOperations(String id) throws CompteNonTrouve;

    HistoriqueCompteDTO getHistoriqueCompte(String id, int page, int taille) throws CompteNonTrouve;

    CompteBancaireDTO activerCompte(String id) throws CompteNonTrouve;

    CompteBancaireDTO suspendreCompte(String id) throws CompteNonTrouve;
}
