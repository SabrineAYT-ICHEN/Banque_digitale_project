package com.estn.mini_projet_banque_digitale.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Data;

@Data
@JsonInclude(JsonInclude.Include.ALWAYS)
public class CompteBancaireDTO {
    private String type;
}
