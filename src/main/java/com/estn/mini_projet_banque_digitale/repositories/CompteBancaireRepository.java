package com.estn.mini_projet_banque_digitale.repositories;

import com.estn.mini_projet_banque_digitale.entities.CompteBancaire;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;


public interface CompteBancaireRepository extends JpaRepository<CompteBancaire, UUID> {
}
