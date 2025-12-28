package com.estn.mini_projet_banque_digitale.web;

import com.estn.mini_projet_banque_digitale.dto.CompteBancaireDTO;
import com.estn.mini_projet_banque_digitale.dto.HistoriqueCompteDTO;
import com.estn.mini_projet_banque_digitale.dto.OperationDTO;
import com.estn.mini_projet_banque_digitale.exceptions.ClientNonTrouve;
import com.estn.mini_projet_banque_digitale.exceptions.CompteNonTrouve;
import com.estn.mini_projet_banque_digitale.exceptions.SoldeInsuffisant;
import com.estn.mini_projet_banque_digitale.services.ServiceCompteBancaire;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@AllArgsConstructor
public class CompteBancaireRestController {
    private final ServiceCompteBancaire serviceCompteBancaire;


    @GetMapping("/comptes/{id}")
    public CompteBancaireDTO getCompteBancaire(@PathVariable String id) throws CompteNonTrouve {
        return serviceCompteBancaire.getCompte(id);
    }

    @GetMapping("/comptes")
    public List<CompteBancaireDTO> listCompteBancaire(){
        return serviceCompteBancaire.listCompteBancaires();
    }
    @GetMapping("/comptes/{id}/operations")
    public List<OperationDTO> operations(@PathVariable String id) throws CompteNonTrouve {
        return serviceCompteBancaire.listOperations(id);
    }
    @GetMapping("/comptes/{id}/pageOperation")
    public HistoriqueCompteDTO getHistoriqueCompte(@PathVariable String id, @RequestParam(name = "page",defaultValue = "0") int page, @RequestParam(name = "taille",defaultValue = "5") int taille) throws CompteNonTrouve {
        return serviceCompteBancaire.getHistoriqueCompte(id,page,taille);
    }
    
    @PostMapping("/comptes/{id}/debiter")
    public ResponseEntity<Map<String, String>> debiter(@PathVariable String id, @RequestParam Double montant) throws CompteNonTrouve, SoldeInsuffisant {
        if (montant == null || montant <= 0) {
            throw new IllegalArgumentException("Le montant doit être positif");
        }
        serviceCompteBancaire.debiter(id, montant);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Débit effectué avec succès");
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/comptes/{id}/crediter")
    public ResponseEntity<Map<String, String>> crediter(@PathVariable String id, @RequestParam Double montant) throws CompteNonTrouve {
        if (montant == null || montant <= 0) {
            throw new IllegalArgumentException("Le montant doit être positif");
        }
        serviceCompteBancaire.crediter(id, montant);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Crédit effectué avec succès");
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/comptes/virement")
    public ResponseEntity<Map<String, String>> virement(@RequestParam String idCompteSource, @RequestParam String idCompteDestination, @RequestParam Double montant) throws SoldeInsuffisant, CompteNonTrouve {
        if (montant == null || montant <= 0) {
            throw new IllegalArgumentException("Le montant doit être positif");
        }
        serviceCompteBancaire.tranferer(idCompteSource, idCompteDestination, montant);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Virement effectué avec succès");
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/comptes/courant")
    public ResponseEntity<CompteBancaireDTO> creerCompteCourant(@RequestParam Long idClient, @RequestParam double soldeInitial, @RequestParam double decouvert) throws ClientNonTrouve {
        if (soldeInitial < 0) {
            throw new IllegalArgumentException("Le solde initial ne peut pas être négatif");
        }
        if (decouvert < 0) {
            throw new IllegalArgumentException("Le découvert ne peut pas être négatif");
        }
        return ResponseEntity.ok(serviceCompteBancaire.enregistrerCompteCourant(idClient, soldeInitial, decouvert));
    }
    
    @PostMapping("/comptes/epargne")
    public ResponseEntity<CompteBancaireDTO> creerCompteEpargne(@RequestParam Long idClient, @RequestParam double soldeInitial, @RequestParam double tauxInteret) throws ClientNonTrouve {
        if (soldeInitial < 0) {
            throw new IllegalArgumentException("Le solde initial ne peut pas être négatif");
        }
        if (tauxInteret < 0 || tauxInteret > 100) {
            throw new IllegalArgumentException("Le taux d'intérêt doit être entre 0 et 100");
        }
        return ResponseEntity.ok(serviceCompteBancaire.enregistrerCompteEpargne(idClient, soldeInitial, tauxInteret));
    }
    
    @PutMapping("/comptes/{id}/activer")
    public ResponseEntity<CompteBancaireDTO> activerCompte(@PathVariable String id) throws CompteNonTrouve {
        CompteBancaireDTO compte = serviceCompteBancaire.activerCompte(id);
        return ResponseEntity.ok(compte);
    }
    
    @PutMapping("/comptes/{id}/suspendre")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CompteBancaireDTO> suspendreCompte(@PathVariable String id) throws CompteNonTrouve {
        CompteBancaireDTO compte = serviceCompteBancaire.suspendreCompte(id);
        return ResponseEntity.ok(compte);
    }

}
