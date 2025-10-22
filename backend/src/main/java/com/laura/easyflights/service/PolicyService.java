package com.laura.easyflights.service;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.laura.easyflights.model.Policy;
import com.laura.easyflights.repository.PolicyRepository;

@Service
public class PolicyService {

    private static final Logger logger = LoggerFactory.getLogger(PolicyService.class);

    private final PolicyRepository policyRepository;

    public PolicyService(PolicyRepository policyRepository) {
        this.policyRepository = policyRepository;
    }

    // ====================================
    // LISTAR TODAS LAS POLÍTICAS
    // ====================================
    public List<Policy> findAllPolicies() {
        logger.info("Obteniendo todas las políticas registradas...");
        List<Policy> policies = policyRepository.findAll();
        logger.info("Se encontraron {} políticas", policies.size());
        return policies;
    }

    // ====================================
    // OBTENER POLÍTICA POR ID
    // ====================================
    public Policy getPolicyById(Long id) {
        logger.info("Buscando política con ID={}", id);
        return policyRepository.findById(id).orElseThrow(() -> {
            logger.warn("No se encontró ninguna política con ID={}", id);
            return new RuntimeException("No se encontró la política con ID " + id);
        });
    }

    // ====================================
    // GUARDAR NUEVA POLÍTICA
    // ====================================
    public Policy savePolicy(Policy policy) {
        logger.info("Intentando guardar nueva política: '{}'", policy.getTitle());

        validatePolicy(policy);

        if (policyRepository.existsByTitle(policy.getTitle().trim())) {
            logger.warn("Ya existe una política con el título '{}'", policy.getTitle());
            throw new IllegalArgumentException("Ya existe una política con el título: " + policy.getTitle());
        }

        Policy saved = policyRepository.save(policy);
        logger.info("Política '{}' creada exitosamente con ID={}", saved.getTitle(), saved.getId());
        return saved;
    }

    // ====================================
    // ACTUALIZAR POLÍTICA EXISTENTE
    // ====================================
    public Policy updatePolicy(Long id, Policy policyDetails) {
        logger.info("Actualizando política con ID={}", id);

        Policy existingPolicy = policyRepository.findById(id).orElseThrow(() -> {
            logger.warn("No existe una política con ID={}", id);
            return new RuntimeException("No existe una política con ID " + id);
        });

        if (policyDetails.getTitle() != null && !policyDetails.getTitle().trim().isEmpty()) {
            existingPolicy.setTitle(policyDetails.getTitle().trim());
        }

        if (policyDetails.getDescription() != null && !policyDetails.getDescription().trim().isEmpty()) {
            existingPolicy.setDescription(policyDetails.getDescription().trim());
        }

        validatePolicy(existingPolicy);

        Policy updated = policyRepository.save(existingPolicy);
        logger.info("Política con ID={} actualizada exitosamente", id);
        return updated;
    }

    // ====================================
    // ELIMINAR POLÍTICA POR ID
    // ====================================
    public void deletePolicy(Long id) {
        logger.info("Intentando eliminar política con ID={}", id);

        if (!policyRepository.existsById(id)) {
            logger.warn("No existe una política con el ID {}", id);
            throw new RuntimeException("No existe una política con el ID " + id);
        }

        policyRepository.deleteById(id);
        logger.info("Política con ID={} eliminada correctamente", id);
    }

    // ====================================
    // VALIDACIÓN DE CAMPOS
    // ====================================
    private void validatePolicy(Policy policy) {
        if (policy == null) {
            logger.warn("Intento de guardar política nula");
            throw new IllegalArgumentException("La política no puede ser nula");
        }

        if (policy.getTitle() == null || policy.getTitle().trim().isEmpty()) {
            logger.warn("Validación fallida: título vacío");
            throw new IllegalArgumentException("El título de la política es obligatorio");
        }

        if (policy.getDescription() == null || policy.getDescription().trim().isEmpty()) {
            logger.warn("Validación fallida: descripción vacía");
            throw new IllegalArgumentException("La descripción de la política es obligatoria");
        }
    }
}
