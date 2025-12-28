package com.estn.mini_projet_banque_digitale.services;

import com.estn.mini_projet_banque_digitale.dto.*;
import com.estn.mini_projet_banque_digitale.entities.*;
import com.estn.mini_projet_banque_digitale.enums.StatCompte;
import com.estn.mini_projet_banque_digitale.enums.TypeOp;
import com.estn.mini_projet_banque_digitale.exceptions.ClientNonTrouve;
import com.estn.mini_projet_banque_digitale.exceptions.CompteNonTrouve;
import com.estn.mini_projet_banque_digitale.exceptions.SoldeInsuffisant;
import com.estn.mini_projet_banque_digitale.mappers.CompteBancaireMapperImpl;
import com.estn.mini_projet_banque_digitale.repositories.ClientRepository;
import com.estn.mini_projet_banque_digitale.repositories.CompteBancaireRepository;
import com.estn.mini_projet_banque_digitale.repositories.OperationRepository;
import com.estn.mini_projet_banque_digitale.repositories.UtilisateurRepository;
import com.estn.mini_projet_banque_digitale.security.SecurityUtils;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
@AllArgsConstructor
@Slf4j
public class ServiceCompteBancaireImpl implements ServiceCompteBancaire {

    private CompteBancaireRepository compteBancaireRepository;
    private ClientRepository clientRepository;
    private OperationRepository operationRepository;
    private CompteBancaireMapperImpl dtoMapper;
    private UtilisateurRepository utilisateurRepository;


    private Long getCurrentUserId() {
        String username = SecurityUtils.getCurrentUsername();
        if (username != null) {
            return utilisateurRepository.findByUsername(username)
                    .map(u -> u.getId())
                    .orElse(null);
        }
        return null;
    }

    private UUID parseUUID(String id) throws CompteNonTrouve {
        try {
            return UUID.fromString(id);
        } catch (IllegalArgumentException e) {
            throw new CompteNonTrouve("ID de compte invalide: " + id);
        }
    }


    @Override
    public ClientDTO enregistrerClient(ClientDTO clientDTO) {
        Client client = dtoMapper.depuisClientDTO(clientDTO);
        Long userId = getCurrentUserId();
        client.setCreatedBy(userId);
        client.setUpdatedBy(userId);
        return dtoMapper.depuisClient(clientRepository.save(client));
    }

    @Override
    public ClientDTO updateClient(ClientDTO clientDTO) {
        Client client = dtoMapper.depuisClientDTO(clientDTO);
        client.setUpdatedBy(getCurrentUserId());
        return dtoMapper.depuisClient(clientRepository.save(client));
    }

    @Override
    public void deleteClient(Long id) throws ClientNonTrouve {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ClientNonTrouve("Client non trouvé"));
        clientRepository.delete(client);
    }

    @Override
    public ClientDTO getClient(Long id) throws ClientNonTrouve {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ClientNonTrouve("Client non trouvé"));
        return dtoMapper.depuisClient(client);
    }

    @Override
    public List<ClientDTO> listClients() {
        return clientRepository.findAll()
                .stream()
                .map(dtoMapper::depuisClient)
                .collect(Collectors.toList());
    }


    @Override
    public CompteBancaireCourantDTO enregistrerCompteCourant(
            Long idClient, double soldeInitial, double decouvert)
            throws ClientNonTrouve {

        Client client = clientRepository.findById(idClient)
                .orElseThrow(() -> new ClientNonTrouve("Client n'existe pas"));

        CompteCourant cc = new CompteCourant();
        cc.setDateCreation(new Date());
        cc.setSolde(soldeInitial);
        cc.setDecouvert(decouvert);
        cc.setClient(client);
        cc.setStatut(StatCompte.CREATED);
        cc.setDevise("DH");
        cc.setCreatedBy(getCurrentUserId());
        cc.setUpdatedBy(getCurrentUserId());

        return dtoMapper.depuisCompteBancaireCourant(
                compteBancaireRepository.save(cc)
        );
    }

    @Override
    public CompteBancaireEpargneDTO enregistrerCompteEpargne(
            Long idClient, double soldeInitial, double tauxInteret)
            throws ClientNonTrouve {

        Client client = clientRepository.findById(idClient)
                .orElseThrow(() -> new ClientNonTrouve("Client n'existe pas"));

        CompteEpargne ce = new CompteEpargne();
        ce.setDateCreation(new Date());
        ce.setSolde(soldeInitial);
        ce.setTauxInteret(tauxInteret);
        ce.setClient(client);
        ce.setStatut(StatCompte.CREATED);
        ce.setDevise("DH");
        ce.setCreatedBy(getCurrentUserId());
        ce.setUpdatedBy(getCurrentUserId());

        return dtoMapper.depuisCompteBancaireEpargne(
                compteBancaireRepository.save(ce)
        );
    }

    @Override
    public CompteBancaireDTO getCompte(String idCompte) throws CompteNonTrouve {
        UUID uuid = parseUUID(idCompte);
        CompteBancaire compte = compteBancaireRepository.findById(uuid)
                .orElseThrow(() -> new CompteNonTrouve("Compte n'existe pas"));

        if (compte instanceof CompteEpargne) {
            return dtoMapper.depuisCompteBancaireEpargne((CompteEpargne) compte);
        } else if (compte instanceof CompteCourant) {
            return dtoMapper.depuisCompteBancaireCourant((CompteCourant) compte);
        } else {
            throw new CompteNonTrouve("Type de compte inconnu");
        }
    }

    @Override
    public List<CompteBancaireDTO> listCompteBancaires() {
        return compteBancaireRepository.findAll()
                .stream()
                .map(c -> {
                    if (c instanceof CompteEpargne) {
                        return dtoMapper.depuisCompteBancaireEpargne((CompteEpargne) c);
                    } else {
                        return dtoMapper.depuisCompteBancaireCourant((CompteCourant) c);
                    }
                })
                .collect(Collectors.toList());
    }


    @Override
    public void debiter(String idCompte, Double montant)
            throws CompteNonTrouve, SoldeInsuffisant {

        if (montant == null || montant <= 0) {
            throw new IllegalArgumentException("Montant invalide");
        }

        UUID uuid = parseUUID(idCompte);
        CompteBancaire compte = compteBancaireRepository.findById(uuid)
                .orElseThrow(() -> new CompteNonTrouve("Compte n'existe pas"));

        double soldeDisponible = compte.getSolde();
        if (compte instanceof CompteCourant) {
            soldeDisponible += ((CompteCourant) compte).getDecouvert();
        }

        if (soldeDisponible < montant) {
            throw new SoldeInsuffisant("Solde insuffisant");
        }

        Operation op = new Operation();
        op.setType(TypeOp.DEBIT);
        op.setMontant(montant);
        op.setDateOp(new Date());
        op.setCompteBancaire(compte);
        op.setPerformedBy(getCurrentUserId());
        operationRepository.save(op);

        compte.setSolde(compte.getSolde() - montant);
        compte.setUpdatedBy(getCurrentUserId());
        compteBancaireRepository.save(compte);
    }

    @Override
    public void crediter(String idCompte, Double montant) throws CompteNonTrouve {
        if (montant == null || montant <= 0) {
            throw new IllegalArgumentException("Montant invalide");
        }

        UUID uuid = parseUUID(idCompte);
        CompteBancaire compte = compteBancaireRepository.findById(uuid)
                .orElseThrow(() -> new CompteNonTrouve("Compte n'existe pas"));

        Operation op = new Operation();
        op.setType(TypeOp.CREDIT);
        op.setMontant(montant);
        op.setDateOp(new Date());
        op.setCompteBancaire(compte);
        op.setPerformedBy(getCurrentUserId());
        operationRepository.save(op);

        compte.setSolde(compte.getSolde() + montant);
        compte.setUpdatedBy(getCurrentUserId());
        compteBancaireRepository.save(compte);
    }

    @Override
    @Transactional
    public void tranferer(String idCompteSource, String idCompteDestination, Double montant)
            throws SoldeInsuffisant, CompteNonTrouve {

        if (idCompteSource.equals(idCompteDestination)) {
            throw new IllegalArgumentException("Comptes identiques");
        }

        debiter(idCompteSource, montant);
        crediter(idCompteDestination, montant);
    }


    @Override
    public List<OperationDTO> listOperations(String id) throws CompteNonTrouve {
        UUID uuid = parseUUID(id);
        return operationRepository.findByCompteBancaireId(uuid)
                .stream()
                .map(dtoMapper::depuisOperation)
                .collect(Collectors.toList());
    }

    @Override
    public HistoriqueCompteDTO getHistoriqueCompte(String id, int page, int taille)
            throws CompteNonTrouve {

        UUID uuid = parseUUID(id);
        CompteBancaire compte = compteBancaireRepository.findById(uuid)
                .orElseThrow(() -> new CompteNonTrouve("Compte non trouvé"));

        Page<Operation> operations =
                operationRepository.findByCompteBancaireId(uuid, PageRequest.of(page, taille));

        HistoriqueCompteDTO dto = new HistoriqueCompteDTO();
        dto.setId(compte.getId().toString());
        dto.setSolde(compte.getSolde());
        dto.setPageCourante(page);
        dto.setTaillePages(taille);
        dto.setTotalPages(operations.getTotalPages());
        dto.setOperationsDTOS(
                operations.getContent().stream()
                        .map(dtoMapper::depuisOperation)
                        .collect(Collectors.toList())
        );
        return dto;
    }

    @Override
    public CompteBancaireDTO activerCompte(String id) throws CompteNonTrouve {
        UUID uuid = parseUUID(id);
        CompteBancaire compte = compteBancaireRepository.findById(uuid)
                .orElseThrow(() -> new CompteNonTrouve("Compte non trouvé"));

        compte.setStatut(StatCompte.ACTIVATED);
        compte.setUpdatedBy(getCurrentUserId());
        compteBancaireRepository.save(compte);

        if (compte instanceof CompteEpargne) {
            return dtoMapper.depuisCompteBancaireEpargne((CompteEpargne) compte);
        } else if (compte instanceof CompteCourant) {
            return dtoMapper.depuisCompteBancaireCourant((CompteCourant) compte);
        } else {
            throw new CompteNonTrouve("Type de compte inconnu");
        }
    }

    @Override
    public CompteBancaireDTO suspendreCompte(String id) throws CompteNonTrouve {
        UUID uuid = parseUUID(id);
        CompteBancaire compte = compteBancaireRepository.findById(uuid)
                .orElseThrow(() -> new CompteNonTrouve("Compte non trouvé"));

        compte.setStatut(StatCompte.SUSPENDED);
        compte.setUpdatedBy(getCurrentUserId());
        compteBancaireRepository.save(compte);

        if (compte instanceof CompteEpargne) {
            return dtoMapper.depuisCompteBancaireEpargne((CompteEpargne) compte);
        } else if (compte instanceof CompteCourant) {
            return dtoMapper.depuisCompteBancaireCourant((CompteCourant) compte);
        } else {
            throw new CompteNonTrouve("Type de compte inconnu");
        }
    }
}
