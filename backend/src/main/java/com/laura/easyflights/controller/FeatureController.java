package com.laura.easyflights.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.laura.easyflights.model.Feature;
import com.laura.easyflights.service.FeatureService;

@RestController
@RequestMapping("/api/features")
@CrossOrigin(origins = "http://localhost:3000")
public class FeatureController {

    private static final Logger logger = LoggerFactory.getLogger(FeatureController.class);
    private final FeatureService featureService;

    public FeatureController(FeatureService featureService) {
        this.featureService = featureService;
    }

    // ================================
    // OBTENER TODAS LAS FEATURES
    // ================================
    @GetMapping
    public ResponseEntity<List<Feature>> getAllFeatures() {
        logger.info("Solicitud recibida: obtener todas las características.");

        List<Feature> features = featureService.getAllFeatures();

        if (features.isEmpty()) {
            logger.warn("No existen características registradas en la base de datos.");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        }

        logger.info("{} características encontradas y enviadas al cliente.", features.size());
        return ResponseEntity.ok(features);
    }

    // ================================
    // OBTENER FEATURE POR ID
    // ================================
    @GetMapping("/{id}")
    public ResponseEntity<Feature> getFeatureById(@PathVariable Long id) {
        logger.info("GET /api/features/{}", id);
        return featureService.getById(id);
    }

    // ================================
    // ACTUALIZAR FEATURE POR ID
    // ================================
    @PutMapping("/{id}")
    public ResponseEntity<Feature> updateFeature(@PathVariable Long id, @RequestBody Feature feature) {
        logger.info("Solicitud recibida: actualizar característica ID={}", id);
        return featureService.updateFeature(id, feature);
    }

    // ================================
    // CREAR NUEVA FEATURE
    // ================================
    @PostMapping
    public ResponseEntity<Feature> createFeature(@RequestBody Feature feature) {
        logger.info("Creando nueva característica: {}", feature.getName());

        if (feature.getName() == null || feature.getName().isBlank()) {
            throw new IllegalArgumentException("El nombre de la característica no puede estar vacío.");
        }

        Feature savedFeature = featureService.saveFeature(feature);
        logger.info("Característica '{}' creada exitosamente con ID={}", savedFeature.getName(), savedFeature.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(savedFeature);
    }

    // ================================
    // ELIMINAR FEATURE POR ID
    // ================================
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteFeature(@PathVariable Long id) {
        logger.info("🗑️ Eliminando característica con ID={}", id);

        featureService.deleteFeature(id);

        logger.info("Característica con ID={} eliminada correctamente.", id);
        return ResponseEntity.ok("Característica eliminada exitosamente");
    }
}
