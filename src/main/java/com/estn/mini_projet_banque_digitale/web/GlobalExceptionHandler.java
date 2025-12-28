package com.estn.mini_projet_banque_digitale.web;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {
    
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, String>> handleAccessDeniedException(AccessDeniedException e) {
        log.warn("Accès refusé: {}", e.getMessage());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Accès refusé. Vous n'avez pas les permissions nécessaires pour effectuer cette action.");
        response.put("error", "FORBIDDEN");
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
    }
    
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleHttpMessageNotReadableException(HttpMessageNotReadableException e) {
        log.error("Erreur de lecture du message HTTP: {}", e.getMessage());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Erreur de format des données. Veuillez vérifier que les données sont correctement formatées.");
        return ResponseEntity.badRequest().body(response);
    }
    
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleMethodArgumentNotValidException(MethodArgumentNotValidException e) {
        log.error("Erreur de validation: {}", e.getMessage());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Erreur de validation: " + e.getBindingResult().getAllErrors().get(0).getDefaultMessage());
        return ResponseEntity.badRequest().body(response);
    }
    
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleGenericException(Exception e) {
        log.error("Erreur inattendue: {}", e.getMessage(), e);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Une erreur inattendue s'est produite: " + e.getMessage());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}
