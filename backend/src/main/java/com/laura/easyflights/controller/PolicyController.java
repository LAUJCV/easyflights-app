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
    // OBTENER TODAS LAS POLÍTICAS
    // ================================
    @GetMapping
    public ResponseEntity<List<Policy>> getAllPolicies() {
        logger.info("Solicitud recibida: obtener todas las políticas.");

        List<Policy> policies = policyService.findAllPolicies();

        if (policies.isEmpty()) {
            logger.warn("No existen políticas registradas actualmente.");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        }

        logger.info("{} políticas encontradas y retornadas al cliente.", policies.size());
        return ResponseEntity.ok(policies);
    }

    // ================================
    // OBTENER POLÌTICA POR ID
    // ================================
    @GetMapping("/{id}")
    public ResponseEntity<Policy> getById(@PathVariable Long id) {
        logger.info("Solicitud: obtener política id={}", id);
        Policy policy = policyService.getPolicyById(id);
        return ResponseEntity.ok(policy);
    }

    // ================================
    // ACTUALIZAR POLÍTICA
    // ================================
    @PutMapping("/{id}")
    public ResponseEntity<Policy> update(@PathVariable Long id, @RequestBody Policy payload) {
        logger.info("Solicitud: actualizar política id={}", id);
        Policy updated = policyService.updatePolicy(id, payload);
        return ResponseEntity.ok(updated);
    }

    // ================================
    // GUARDAR NUEVA POLÍTICA
    // ================================
    @PostMapping
    public ResponseEntity<Policy> savePolicy(@RequestBody Policy policy) {
        logger.info("Creando nueva política: {}", policy.getTitle());

        if (policy.getTitle() == null || policy.getTitle().isBlank()) {
            throw new IllegalArgumentException("El título de la política no puede estar vacío.");
        }

        Policy savedPolicy = policyService.savePolicy(policy);
        logger.info("Política '{}' creada exitosamente con ID={}", savedPolicy.getTitle(), savedPolicy.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(savedPolicy);
    }

    // ================================
    // ELIMINAR POLÍTICA POR ID
    // ================================
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deletePolicy(@PathVariable Long id) {
        logger.info("Eliminando política con ID={}", id);

        policyService.deletePolicy(id);

        logger.info("Política con ID={} eliminada correctamente.", id);
        return ResponseEntity.ok("Política eliminada exitosamente");
    }
}
