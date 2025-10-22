package com.laura.easyflights.service;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.laura.easyflights.model.Feature;
import com.laura.easyflights.repository.FeatureRepository;

@Service
public class FeatureService {

    private static final Logger logger = LoggerFactory.getLogger(FeatureService.class);

    private final FeatureRepository featureRepository;

    public FeatureService(FeatureRepository featureRepository) {
        this.featureRepository = featureRepository;
    }

    // ====================================
    // OBTENER TODAS LAS FEATURES
    // ====================================
    public List<Feature> getAllFeatures() {
        logger.info("Obteniendo todas las características registradas...");
        List<Feature> features = featureRepository.findAll();
        logger.info("Se encontraron {} características", features.size());
        return features;
    }

    // ====================================
    // OBTENER FEATURE POR ID
    // ====================================
    public ResponseEntity<Feature> getById(Long id) {
        var feature = featureRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Característica no encontrada con ID=" + id));
        return ResponseEntity.ok(feature);
    }

    // ================================
    // ACTUALIZAR
    // ================================
    public ResponseEntity<Feature> updateFeature(Long id, Feature updatedFeature) {
        Feature existing = featureRepository.findById(id).orElse(null);

        if (existing == null) {
            logger.warn("Característica con ID={} no encontrada.", id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        if (updatedFeature.getName() != null && !updatedFeature.getName().isBlank()) {
            existing.setName(updatedFeature.getName());
        }
        if (updatedFeature.getIcon() != null && !updatedFeature.getIcon().isBlank()) {
            existing.setIcon(updatedFeature.getIcon());
        }

        Feature saved = featureRepository.save(existing);
        logger.info("Característica ID={} actualizada correctamente", saved.getId());
        return ResponseEntity.ok(saved);
    }

    // ====================================
    // CREAR NUEVA FEATURE CON VALIDACIÓN
    // ====================================
    public Feature saveFeature(Feature feature) {
        logger.info("Intentando guardar nueva característica: {}", feature.getName());

        if (feature.getName() == null || feature.getName().trim().isEmpty()) {
            logger.warn("Creación fallida: nombre nulo o vacío");
            throw new IllegalArgumentException("El nombre de la característica es obligatorio");
        }

        if (featureRepository.existsByNameIgnoreCase(feature.getName().trim())) {
            logger.warn("Ya existe una característica con el nombre '{}'", feature.getName());
            throw new RuntimeException("Ya existe una característica con el nombre: " + feature.getName());
        }

        if (feature.getIcon() == null || feature.getIcon().trim().isEmpty()) {
            logger.warn("Creación fallida: ícono no proporcionado para '{}'", feature.getName());
            throw new IllegalArgumentException("Debe seleccionar un ícono para la característica");
        }

        Feature saved = featureRepository.save(feature);
        logger.info("Característica '{}' creada exitosamente con ID={}", saved.getName(), saved.getId());
        return saved;
    }

    // ====================================
    // ELIMINAR FEATURE POR ID
    // ====================================
    public void deleteFeature(Long id) {
        logger.info("Intentando eliminar característica con ID={}", id);

        if (!featureRepository.existsById(id)) {
            logger.warn("No existe una característica con el ID {}", id);
            throw new RuntimeException("No existe una característica con el ID " + id);
        }

        featureRepository.deleteById(id);
        logger.info("Característica con ID={} eliminada correctamente", id);
    }
}
