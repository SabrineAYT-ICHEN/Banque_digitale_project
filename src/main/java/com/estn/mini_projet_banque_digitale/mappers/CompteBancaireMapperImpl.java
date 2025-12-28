package com.estn.mini_projet_banque_digitale.mappers;

import com.estn.mini_projet_banque_digitale.dto.ClientDTO;
import com.estn.mini_projet_banque_digitale.dto.CompteBancaireCourantDTO;
import com.estn.mini_projet_banque_digitale.dto.CompteBancaireEpargneDTO;
import com.estn.mini_projet_banque_digitale.dto.OperationDTO;
import com.estn.mini_projet_banque_digitale.entities.Client;
import com.estn.mini_projet_banque_digitale.entities.CompteCourant;
import com.estn.mini_projet_banque_digitale.entities.CompteEpargne;
import com.estn.mini_projet_banque_digitale.entities.Operation;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

@Service
public class CompteBancaireMapperImpl {
    public ClientDTO depuisClient(Client client) {
        if (client == null) {
            return null;
        }
        ClientDTO clientDTO = new ClientDTO();
        BeanUtils.copyProperties(client, clientDTO);
        return clientDTO;
    }
    public Client depuisClientDTO(ClientDTO clientDTO) {
        Client client = new Client();
        BeanUtils.copyProperties(clientDTO, client);
        return client;
    }

    public CompteBancaireEpargneDTO depuisCompteBancaireEpargne(CompteEpargne compteEpargne) {
        if (compteEpargne == null) {
            return null;
        }
        CompteBancaireEpargneDTO compteBancaireEpargneDTO = new CompteBancaireEpargneDTO();
        BeanUtils.copyProperties(compteEpargne, compteBancaireEpargneDTO);
        compteBancaireEpargneDTO.setId(compteEpargne.getId() != null ? compteEpargne.getId().toString() : null);
        if (compteEpargne.getClient() != null) {
            compteBancaireEpargneDTO.setClientDTO(depuisClient(compteEpargne.getClient()));
        }
        compteBancaireEpargneDTO.setType(compteEpargne.getClass().getSimpleName());

        return compteBancaireEpargneDTO;
    }

    public CompteEpargne depuisCompteEpargneDTO(CompteBancaireEpargneDTO compteBancaireEpargneDTO) {
        CompteEpargne compteEpargne = new CompteEpargne();
        BeanUtils.copyProperties(compteBancaireEpargneDTO, compteEpargne);
        compteEpargne.setClient(depuisClientDTO(compteBancaireEpargneDTO.getClientDTO()));
        return compteEpargne;
    }

    public CompteBancaireCourantDTO depuisCompteBancaireCourant(CompteCourant compteCourant) {
        CompteBancaireCourantDTO compteBancaireCourantDTO = new CompteBancaireCourantDTO();
        BeanUtils.copyProperties(compteCourant, compteBancaireCourantDTO);
        compteBancaireCourantDTO.setId(compteCourant.getId() != null ? compteCourant.getId().toString() : null);
        compteBancaireCourantDTO.setClientDTO(depuisClient(compteCourant.getClient()));
        compteBancaireCourantDTO.setType(compteCourant.getClass().getSimpleName());

        return compteBancaireCourantDTO;
    }
    public CompteCourant depuisCompteCourantDTO(CompteBancaireCourantDTO compteCourantDTO) {
        CompteCourant compteCourant = new CompteCourant();
        BeanUtils.copyProperties(compteCourantDTO, compteCourant);
        compteCourant.setClient(depuisClientDTO(compteCourantDTO.getClientDTO()));
        return compteCourant;
    }

    public OperationDTO depuisOperation(Operation operation) {
        if (operation == null) {
            return null;
        }
        OperationDTO operationDTO = new OperationDTO();
        BeanUtils.copyProperties(operation, operationDTO);
        return operationDTO;
    }

}
