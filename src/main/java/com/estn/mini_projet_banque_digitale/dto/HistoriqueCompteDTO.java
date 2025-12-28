package com.estn.mini_projet_banque_digitale.dto;


import lombok.Data;

import java.util.List;

@Data
public class HistoriqueCompteDTO {

    private String id;
    private double solde;
    private int pageCourante;
    private int totalPages;
    private int taillePages;
    private List<OperationDTO> operationsDTOS;
}
