package com.estn.mini_projet_banque_digitale.repositories;

import com.estn.mini_projet_banque_digitale.entities.Client;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClientRepository extends JpaRepository<Client, Long> {
}
