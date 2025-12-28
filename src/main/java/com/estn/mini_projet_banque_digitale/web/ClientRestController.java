package com.estn.mini_projet_banque_digitale.web;

import com.estn.mini_projet_banque_digitale.dto.ClientDTO;
import com.estn.mini_projet_banque_digitale.exceptions.ClientNonTrouve;
import com.estn.mini_projet_banque_digitale.services.ServiceCompteBancaire;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@AllArgsConstructor
@Slf4j
public class ClientRestController {
    private ServiceCompteBancaire serviceCompteBancaire;

    @GetMapping("/clients")
    public List<ClientDTO> clients(){
        return serviceCompteBancaire.listClients();
    }
    @GetMapping("/clients/{id}")
    public ClientDTO getClient(@PathVariable Long id) throws ClientNonTrouve {
        return serviceCompteBancaire.getClient(id);
    }
    @PostMapping("/clients")
    public ClientDTO saveClient(@RequestBody ClientDTO clientDTO) throws ClientNonTrouve {
        return serviceCompteBancaire.enregistrerClient(clientDTO);
    }
     @PutMapping("/clients/{id}")
    public ClientDTO updateClient(@RequestBody ClientDTO clientDTO,@PathVariable Long id) throws ClientNonTrouve {
         clientDTO.setId(id);
        return serviceCompteBancaire.updateClient(clientDTO);
    }

    @DeleteMapping("/clients/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteClient(@PathVariable Long id) throws ClientNonTrouve {
        serviceCompteBancaire.deleteClient(id);
    }
}
