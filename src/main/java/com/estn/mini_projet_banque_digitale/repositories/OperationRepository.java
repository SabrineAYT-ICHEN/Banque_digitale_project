package com.estn.mini_projet_banque_digitale.repositories;

import com.estn.mini_projet_banque_digitale.entities.Operation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;


public interface OperationRepository extends JpaRepository<Operation, Long> {
    List<Operation> findByCompteBancaireId(UUID id);

    Page<Operation> findByCompteBancaireId(UUID id, Pageable pageable);

}
