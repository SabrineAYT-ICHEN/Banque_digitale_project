package com.estn.mini_projet_banque_digitale.entities;

import com.estn.mini_projet_banque_digitale.enums.StatCompte;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;
import java.util.List;
import java.util.UUID;


@Entity
@AllArgsConstructor
@NoArgsConstructor
@Data
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "TYPE",length = 4)


public class CompteBancaire {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    private Date dateCreation;
    private double solde;

    @Enumerated(EnumType.STRING)
    private StatCompte statut;

    private String devise;

    @ManyToOne
    private Client client;

    @OneToMany(mappedBy = "compteBancaire",fetch = FetchType.LAZY)
    private List<Operation> operations;
    
    private Long createdBy;
    private Long updatedBy;
}
