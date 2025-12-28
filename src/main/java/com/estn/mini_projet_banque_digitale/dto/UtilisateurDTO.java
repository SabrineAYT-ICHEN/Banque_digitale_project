package com.estn.mini_projet_banque_digitale.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UtilisateurDTO {
    private Long id;
    private String username;
    private String email;
    private List<String> roles;
    private boolean active;
}

