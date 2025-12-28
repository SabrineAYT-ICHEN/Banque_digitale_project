package com.estn.mini_projet_banque_digitale.dto;

import com.estn.mini_projet_banque_digitale.enums.TypeOp;
import lombok.Data;

import java.util.Date;


@Data
public class OperationDTO {
    private Long id;
    private Date dateOp;
    private double montant;
    private TypeOp type;
}
