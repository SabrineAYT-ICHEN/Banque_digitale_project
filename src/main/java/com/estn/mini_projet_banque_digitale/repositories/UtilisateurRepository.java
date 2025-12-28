package com.estn.mini_projet_banque_digitale.repositories;

import com.estn.mini_projet_banque_digitale.entities.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
    Optional<Utilisateur> findByUsername(String username);
    boolean existsByUsername(String username);
    Optional<Utilisateur> findByEmail(String email);
}

