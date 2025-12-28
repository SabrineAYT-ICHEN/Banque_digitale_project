package com.estn.mini_projet_banque_digitale.services;

import com.estn.mini_projet_banque_digitale.dto.AuthRequest;
import com.estn.mini_projet_banque_digitale.dto.AuthResponse;
import com.estn.mini_projet_banque_digitale.dto.ChangePasswordDTO;
import com.estn.mini_projet_banque_digitale.dto.UtilisateurDTO;
import com.estn.mini_projet_banque_digitale.entities.Utilisateur;
import com.estn.mini_projet_banque_digitale.repositories.UtilisateurRepository;
import com.estn.mini_projet_banque_digitale.security.JwtUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
@Slf4j
public class AuthService {
    
    @Autowired
    private UtilisateurRepository utilisateurRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private AuthenticationManager authenticationManager;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private UserDetailsService userDetailsService;
    
    public AuthResponse authenticate(AuthRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );
        
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());
        
        Utilisateur utilisateur = utilisateurRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        
        String token = jwtUtil.generateToken(userDetails, utilisateur.getId(), utilisateur.getRoles());
        
        return new AuthResponse(token, request.getUsername(), utilisateur.getId(), utilisateur.getRoles(), "Authentification réussie");
    }
    
    public UtilisateurDTO register(UtilisateurDTO utilisateurDTO, String password) {
        if (utilisateurRepository.existsByUsername(utilisateurDTO.getUsername())) {
            throw new RuntimeException("Le nom d'utilisateur existe déjà");
        }
        
        List<String> roles = utilisateurDTO.getRoles() != null && !utilisateurDTO.getRoles().isEmpty() 
            ? utilisateurDTO.getRoles() 
            : List.of("EMPLOYE");
        
        if (roles.size() > 1) {
            throw new RuntimeException("Un utilisateur ne peut avoir qu'un seul rôle (ADMIN ou EMPLOYE)");
        }
        
        String role = roles.get(0);
        if (!role.equals("ADMIN") && !role.equals("EMPLOYE")) {
            throw new RuntimeException("Le rôle doit être ADMIN ou EMPLOYE");
        }
        
        Utilisateur utilisateur = new Utilisateur();
        utilisateur.setUsername(utilisateurDTO.getUsername());
        utilisateur.setEmail(utilisateurDTO.getEmail());
        utilisateur.setPassword(passwordEncoder.encode(password));
        utilisateur.setRoles(new ArrayList<>(List.of(role)));
        utilisateur.setActive(true);
        
        Utilisateur saved = utilisateurRepository.save(utilisateur);
        return convertToDTO(saved);
    }
    
    public void changePassword(String username, ChangePasswordDTO changePasswordDTO) {
        Utilisateur utilisateur = utilisateurRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        
        boolean passwordMatches = passwordEncoder.matches(changePasswordDTO.getCurrentPassword(), utilisateur.getPassword());
        
        if (!passwordMatches) {
            throw new RuntimeException("Mot de passe actuel incorrect");
        }
        
        if (passwordEncoder.matches(changePasswordDTO.getNewPassword(), utilisateur.getPassword())) {
            throw new RuntimeException("Le nouveau mot de passe doit être différent du mot de passe actuel");
        }
        
        utilisateur.setPassword(passwordEncoder.encode(changePasswordDTO.getNewPassword()));
        utilisateurRepository.save(utilisateur);
    }
    
    public List<UtilisateurDTO> getAllUsers() {
        return utilisateurRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    public UtilisateurDTO getUserById(Long id) {
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        return convertToDTO(utilisateur);
    }
    
    public UtilisateurDTO updateUser(Long id, UtilisateurDTO utilisateurDTO) {
        log.info("=== SERVICE: Début updateUser ===");
        log.info("ID: {}, DTO: {}", id, utilisateurDTO);
        
        if (utilisateurDTO == null) {
            log.error("UtilisateurDTO est null dans le service!");
            throw new RuntimeException("Les données de l'utilisateur sont manquantes");
        }
        
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Utilisateur avec ID {} non trouvé", id);
                    return new RuntimeException("Utilisateur non trouvé");
                });
        
        String oldUsername = utilisateur.getUsername();
        log.info("Utilisateur trouvé: {}", oldUsername);
        
        if (utilisateurDTO.getUsername() != null && !utilisateurDTO.getUsername().trim().isEmpty()) {
            String newUsername = utilisateurDTO.getUsername().trim();
            if (newUsername.length() < 3 || newUsername.length() > 50) {
                throw new RuntimeException("Le nom d'utilisateur doit contenir entre 3 et 50 caractères");
            }
            if (!newUsername.equals(oldUsername)) {
                if (utilisateurRepository.existsByUsername(newUsername)) {
                    throw new RuntimeException("Ce nom d'utilisateur est déjà utilisé par un autre utilisateur");
                }
                utilisateur.setUsername(newUsername);
                log.info("Username mis à jour: {} -> {}", oldUsername, newUsername);
            }
        }
        
        if (utilisateurDTO.getEmail() == null || utilisateurDTO.getEmail().trim().isEmpty()) {
            log.error("Email manquant dans le DTO");
            throw new RuntimeException("L'email est requis");
        }
        
        String email = utilisateurDTO.getEmail().trim();
        if (!email.matches("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$")) {
            throw new RuntimeException("Format d'email invalide");
        }
        utilisateurRepository.findByEmail(email).ifPresent(existingUser -> {
            if (!existingUser.getId().equals(id)) {
                throw new RuntimeException("Cet email est déjà utilisé par un autre utilisateur");
            }
        });
        utilisateur.setEmail(email);
        
        List<String> roles = utilisateurDTO.getRoles();
        if (roles == null || roles.isEmpty()) {
            roles = utilisateur.getRoles();
            if (roles == null || roles.isEmpty()) {
                throw new RuntimeException("Un rôle doit être spécifié (ADMIN ou EMPLOYE)");
            }
        }
        
        if (roles.size() > 1) {
            throw new RuntimeException("Un utilisateur ne peut avoir qu'un seul rôle (ADMIN ou EMPLOYE)");
        }
        
        String role = roles.get(0);
        if (role == null || role.trim().isEmpty()) {
            throw new RuntimeException("Le rôle ne peut pas être vide");
        }
        role = role.trim().toUpperCase();
        if (!role.equals("ADMIN") && !role.equals("EMPLOYE")) {
            throw new RuntimeException("Le rôle doit être ADMIN ou EMPLOYE");
        }
        
        utilisateur.setRoles(new ArrayList<>(List.of(role)));
        utilisateur.setActive(true);
        
        Utilisateur saved = utilisateurRepository.save(utilisateur);
        return convertToDTO(saved);
    }
    
    public void deleteUser(Long id) {
        utilisateurRepository.deleteById(id);
    }
    
    private UtilisateurDTO convertToDTO(Utilisateur utilisateur) {
        UtilisateurDTO dto = new UtilisateurDTO();
        dto.setId(utilisateur.getId());
        dto.setUsername(utilisateur.getUsername());
        dto.setEmail(utilisateur.getEmail());
        dto.setRoles(utilisateur.getRoles());
        dto.setActive(utilisateur.isActive());
        return dto;
    }
}

