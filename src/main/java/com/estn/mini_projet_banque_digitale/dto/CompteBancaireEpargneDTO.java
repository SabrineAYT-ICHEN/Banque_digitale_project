package com.estn.mini_projet_banque_digitale.dto;

import com.estn.mini_projet_banque_digitale.enums.StatCompte;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.Date;

@Data
@EqualsAndHashCode(callSuper = false)
public class CompteBancaireEpargneDTO extends CompteBancaireDTO {
    private String id;
    private Date dateCreation;
    private double solde;
    private StatCompte statut;
    private String devise;
    private ClientDTO clientDTO;
    private double tauxInteret;

}
