package com.laura.easyflights.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.laura.easyflights.model.Policy;
import com.laura.easyflights.service.PolicyService;

@RestController
@RequestMapping("/api/policies")
@CrossOrigin(origins = "http://localhost:3000")
public class PolicyController {

    private static final Logger logger = LoggerFactory.getLogger(PolicyController.class);

    private final PolicyService policyService;

    public PolicyController(PolicyService policyService) {
        this.policyService = policyService;
    }

    // ================================
    //  OBTENER TODAS LAS POLÍTICAS
    // ================================
    @GetMapping
    public ResponseEntity<?> getAllPolicies() {
        logger.info(" Solicitud recibida: obtener todas las políticas.");

        try {
            List<Policy> policies = policyService.findAllPolicies();

            if (policies.isEmpty()) {
                logger.warn("No existen políticas registradas actualmente.");
                return ResponseEntity.status(HttpStatus.NO_CONTENT)
                        .body("No existen políticas registradas actualmente");
            }

            logger.info(" {} políticas encontradas y retornadas al cliente.", policies.size());
            return ResponseEntity.ok(policies);

        } catch (Exception e) {
            logger.error("Error al obtener las políticas: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al obtener las políticas: " + e.getMessage());
        }
    }

    // ================================
    // GUARDAR NUEVA POLÍTICA
    // ================================
    @PostMapping
    public ResponseEntity<?> savePolicy(@RequestBody Policy policy) {
        logger.info("🆕 Solicitud recibida para crear una nueva política: {}", policy.getTitle());

        try {
            Policy savedPolicy = policyService.savePolicy(policy);
            logger.info("Política '{}' creada exitosamente con ID={}", savedPolicy.getTitle(), savedPolicy.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(savedPolicy);

        } catch (IllegalArgumentException err) {
            logger.warn("Error de validación al crear política '{}': {}", policy.getTitle(), err.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(err.getMessage());

        } catch (Exception e) {
            logger.error("Error inesperado al guardar la política '{}': {}", policy.getTitle(), e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al guardar la política: " + e.getMessage());
        }
    }

    // ================================
    // ELIMINAR POLÍTICA POR ID
    // ================================
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePolicy(@PathVariable Long id) {
        logger.info("Solicitud recibida para eliminar la política con ID={}", id);

        try {
            policyService.deletePolicy(id);
            logger.info("Política con ID={} eliminada correctamente.", id);
            return ResponseEntity.ok("Política eliminada exitosamente");

        } catch (RuntimeException e) {
            logger.warn("Política con ID={} no encontrada: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error interno al eliminar la política con ID={}: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al eliminar la política: " + e.getMessage());
        }
    }
}
