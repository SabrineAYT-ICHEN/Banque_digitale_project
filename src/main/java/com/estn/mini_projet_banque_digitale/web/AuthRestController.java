package com.estn.mini_projet_banque_digitale.web;

import com.estn.mini_projet_banque_digitale.dto.*;
import com.estn.mini_projet_banque_digitale.services.AuthService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@AllArgsConstructor
@Slf4j
public class AuthRestController {
    
    private AuthService authService;
    
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        try {
            AuthResponse response = authService.authenticate(request);
            return ResponseEntity.ok(response);
        } catch (BadCredentialsException e) {
            log.warn("Tentative de connexion échouée pour l'utilisateur: {}", request.getUsername());
            return ResponseEntity.badRequest()
                    .body(AuthResponse.builder()
                            .message("Nom d'utilisateur ou mot de passe incorrect")
                            .build());
        } catch (Exception e) {
            log.error("Erreur lors de l'authentification pour l'utilisateur: {}", request.getUsername(), e);
            return ResponseEntity.badRequest()
                    .body(AuthResponse.builder()
                            .message("Erreur d'authentification: " + e.getMessage())
                            .build());
        }
    }
    
    @PostMapping("/register")
    public ResponseEntity<UtilisateurDTO> register(@Valid @RequestBody RegisterRequest request) {
        UtilisateurDTO utilisateurDTO = new UtilisateurDTO();
        utilisateurDTO.setUsername(request.getUsername());
        utilisateurDTO.setEmail(request.getEmail());
        utilisateurDTO.setRoles(request.getRoles());
        
        UtilisateurDTO saved = authService.register(utilisateurDTO, request.getPassword());
        return ResponseEntity.ok(saved);
    }
    
    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(Authentication authentication, @Valid @RequestBody ChangePasswordDTO changePasswordDTO) {
        try {
            String username = authentication.getName();
            authService.changePassword(username, changePasswordDTO);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Mot de passe modifié avec succès");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Erreur: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UtilisateurDTO>> getAllUsers() {
        return ResponseEntity.ok(authService.getAllUsers());
    }
    
    @GetMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UtilisateurDTO> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(authService.getUserById(id));
    }
    
    @PutMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody(required = false) UtilisateurDTO utilisateurDTO, Authentication authentication) {
        try {
            log.info("=== DÉBUT MODIFICATION UTILISATEUR ===");
            log.info("ID utilisateur à modifier: {}", id);
            log.info("Utilisateur connecté: {}", authentication != null ? authentication.getName() : "unknown");
            if (authentication != null) {
                log.info("Rôles de l'utilisateur connecté: {}", authentication.getAuthorities());
            }
            
            if (utilisateurDTO == null) {
                log.error("UtilisateurDTO est null!");
                Map<String, String> response = new HashMap<>();
                response.put("message", "Les données de l'utilisateur sont manquantes");
                return ResponseEntity.badRequest().body(response);
            }
            
            log.info("Données reçues pour la modification: email={}, roles={}", utilisateurDTO.getEmail(), utilisateurDTO.getRoles());
            log.info("DTO complet: {}", utilisateurDTO);
            
            UtilisateurDTO updated = authService.updateUser(id, utilisateurDTO);
            log.info("Utilisateur {} modifié avec succès", id);
            log.info("=== FIN MODIFICATION UTILISATEUR (SUCCÈS) ===");
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            log.error("=== ERREUR RUNTIME LORS DE LA MODIFICATION ===");
            log.error("Erreur lors de la modification de l'utilisateur {}: {}", id, e.getMessage(), e);
            Map<String, String> response = new HashMap<>();
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            log.error("=== ERREUR INATTENDUE LORS DE LA MODIFICATION ===");
            log.error("Erreur inattendue lors de la modification de l'utilisateur {}: {}", id, e.getMessage(), e);
            e.printStackTrace();
            Map<String, String> response = new HashMap<>();
            response.put("message", "Une erreur inattendue s'est produite: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }
    
    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteUser(@PathVariable Long id, Authentication authentication) {
        log.info("Tentative de suppression de l'utilisateur {} par {}", id, authentication != null ? authentication.getName() : "unknown");
        if (authentication != null) {
            log.info("Rôles de l'utilisateur connecté: {}", authentication.getAuthorities());
        }
        authService.deleteUser(id);
        return ResponseEntity.ok("Utilisateur supprimé avec succès");
    }
}

