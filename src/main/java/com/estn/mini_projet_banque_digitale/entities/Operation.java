package com.estn.mini_projet_banque_digitale.entities;

import com.estn.mini_projet_banque_digitale.enums.TypeOp;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Data
public class Operation {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Date dateOp;
    private double montant;
    @Enumerated(EnumType.STRING)
    private TypeOp type;

    @ManyToOne
    @JoinColumn(name = "compte_bancaire_id")
    private CompteBancaire compteBancaire;
    
    private Long performedBy;
}
