package com.estn.mini_projet_banque_digitale.config;

import com.estn.mini_projet_banque_digitale.entities.Utilisateur;
import com.estn.mini_projet_banque_digitale.repositories.UtilisateurRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Arrays;

@Slf4j
@Component
@Order(1)
public class DataInitializer implements CommandLineRunner {
    
    @Autowired
    private UtilisateurRepository utilisateurRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) {
        try {
            if (utilisateurRepository == null) {
                log.error("Erreur: UtilisateurRepository n'est pas injecté!");
                return;
            }
            
            if (passwordEncoder == null) {
                log.error("Erreur: PasswordEncoder n'est pas injecté!");
                return;
            }
            
            long nombreUtilisateurs = utilisateurRepository.count();
            log.info("Nombre d'utilisateurs dans la base de données: {}", nombreUtilisateurs);
            
            if (nombreUtilisateurs == 0) {
                log.info("Aucun utilisateur trouvé. Création des utilisateurs par défaut...");
                
                Utilisateur admin = new Utilisateur();
                admin.setUsername("admin");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setEmail("admin@banque.com");
                admin.setRoles(new ArrayList<>(Arrays.asList("ADMIN")));
                admin.setActive(true);
                
                Utilisateur savedAdmin = utilisateurRepository.save(admin);
                
                log.info("==========================================");
                log.info("Utilisateur admin créé avec succès!");
                log.info("ID: {}", savedAdmin.getId());
                log.info("Username: admin");
                log.info("Password: admin123");
                log.info("Email: admin@banque.com");
                log.info("Roles: ADMIN");
                log.info("==========================================");
                
                Utilisateur employe = new Utilisateur();
                employe.setUsername("employe");
                employe.setPassword(passwordEncoder.encode("employe123"));
                employe.setEmail("employe@banque.com");
                employe.setRoles(new ArrayList<>(Arrays.asList("EMPLOYE")));
                employe.setActive(true);
                
                Utilisateur savedEmploye = utilisateurRepository.save(employe);
                
                log.info("==========================================");
                log.info("Utilisateur employé créé avec succès!");
                log.info("ID: {}", savedEmploye.getId());
                log.info("Username: employe");
                log.info("Password: employe123");
                log.info("Email: employe@banque.com");
                log.info("Roles: EMPLOYE");
                log.info("==========================================");
            } else {
                log.info("Des utilisateurs existent déjà. Aucun utilisateur par défaut créé.");
            }
            
        } catch (Exception e) {
            log.error("Erreur lors de l'initialisation des données: {}", e.getMessage(), e);
            log.warn("L'application continuera de démarrer, mais l'utilisateur admin pourrait ne pas être créé.");
        }
    }
}

