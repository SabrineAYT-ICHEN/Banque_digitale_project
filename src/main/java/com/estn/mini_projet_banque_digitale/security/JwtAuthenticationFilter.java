package com.estn.mini_projet_banque_digitale.security;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.security.SignatureException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private UserDetailsService userDetailsService;
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        
        if ("PUT".equals(request.getMethod()) && request.getRequestURI().contains("/api/auth/users/")) {
            log.info("=== FILTRE JWT: Requête PUT détectée ===");
            log.info("Méthode: {}", request.getMethod());
            log.info("URI: {}", request.getRequestURI());
            log.info("Content-Type: {}", request.getContentType());
            log.info("Authorization header présent: {}", request.getHeader("Authorization") != null);
        }
        
        final String authorizationHeader = request.getHeader("Authorization");
        
        String username = null;
        String jwt = null;
        
        try {
            if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
                jwt = authorizationHeader.substring(7);
                username = jwtUtil.extractUsername(jwt);
            }
            
            if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                try {
                    UserDetails userDetails = this.userDetailsService.loadUserByUsername(username);
                    
                    if (jwtUtil.validateToken(jwt, userDetails)) {
                        log.info("Authentification réussie pour l'utilisateur: {}, autorités: {}", username, userDetails.getAuthorities());
                        UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                                userDetails, null, userDetails.getAuthorities());
                        authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                        SecurityContextHolder.getContext().setAuthentication(authToken);
                        log.info("SecurityContext mis à jour avec les autorités: {}", SecurityContextHolder.getContext().getAuthentication().getAuthorities());
                    } else {
                        log.warn("Token JWT invalide pour l'utilisateur: {}", username);
                    }
                } catch (UsernameNotFoundException e) {
                    log.warn("Utilisateur non trouvé: {}", username);
                }
            } else if (username != null) {
                Authentication existingAuth = SecurityContextHolder.getContext().getAuthentication();
                if (existingAuth != null) {
                    log.info("Authentification existante pour l'utilisateur: {}, autorités: {}", username, existingAuth.getAuthorities());
                }
            }
        } catch (ExpiredJwtException e) {
            log.warn("Token JWT expiré: {}", e.getMessage());
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"error\": \"Token expiré\"}");
            return;
        } catch (SignatureException e) {
            log.warn("Signature JWT invalide: {}", e.getMessage());
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"error\": \"Token invalide\"}");
            return;
        } catch (Exception e) {
            log.error("Erreur lors de la validation du token JWT: {}", e.getMessage());
        }
        
        chain.doFilter(request, response);
    }
}

