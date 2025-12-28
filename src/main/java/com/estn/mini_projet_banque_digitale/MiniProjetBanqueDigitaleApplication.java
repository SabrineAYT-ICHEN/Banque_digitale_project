package com.estn.mini_projet_banque_digitale;

import com.estn.mini_projet_banque_digitale.dto.ClientDTO;
import com.estn.mini_projet_banque_digitale.exceptions.ClientNonTrouve;
import com.estn.mini_projet_banque_digitale.services.ServiceCompteBancaire;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.core.annotation.Order;

@SpringBootApplication
public class MiniProjetBanqueDigitaleApplication {

    public static void main(String[] args) {
        SpringApplication.run(MiniProjetBanqueDigitaleApplication.class, args);
    }

    @Bean
    @Order(2)
    CommandLineRunner commandLineRunner(ServiceCompteBancaire serviceCompteBancaire) {
        return args -> {
            if (serviceCompteBancaire.listClients().isEmpty()) {
                ClientDTO client = new ClientDTO();
                client.setNom("Sabrine");
                client.setEmail("sabrine@gmail.com");
                ClientDTO savedClient = serviceCompteBancaire.enregistrerClient(client);
                
                try {
                    serviceCompteBancaire.enregistrerCompteCourant(savedClient.getId(), 50000.0, 9000.0);
                    serviceCompteBancaire.enregistrerCompteEpargne(savedClient.getId(), 100000.0, 5.5);
                } catch (ClientNonTrouve e) {
                }
            }
        };
    }

}
