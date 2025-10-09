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
    // GUARDAR POLÍTICA CON VALIDACIÓN
    // ====================================
    public Policy savePolicy(Policy policy) {
        logger.info("Intentando guardar nueva política: '{}'", policy.getTitle());

        if (policy.getTitle() == null || policy.getTitle().trim().isEmpty()) {
            logger.warn("Creación fallida: título nulo o vacío");
            throw new IllegalArgumentException("El título de la política es obligatorio");
        }

        if (policyRepository.existsByTitle(policy.getTitle().trim())) {
            logger.warn("Ya existe una política con el título '{}'", policy.getTitle());
            throw new IllegalArgumentException("Ya existe una política con el título: " + policy.getTitle());
        }

        if (policy.getDescription() == null || policy.getDescription().trim().isEmpty()) {
            logger.warn("Creación fallida: descripción vacía en política '{}'", policy.getTitle());
            throw new IllegalArgumentException("La descripción de la política no puede estar vacía");
        }

        Policy saved = policyRepository.save(policy);
        logger.info("Política '{}' creada exitosamente con ID={}", saved.getTitle(), saved.getId());
        return saved;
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
}
