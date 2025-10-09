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
    public ResponseEntity<?> getAllFeatures() {
        logger.info("Solicitud recibida: obtener todas las características.");

        try {
            List<Feature> features = featureService.getAllFeatures();

            if (features.isEmpty()) {
                logger.warn("No existen características registradas en la base de datos.");
                return ResponseEntity.status(HttpStatus.NO_CONTENT)
                        .body("No existen características registradas");
            }

            logger.info("{} características encontradas y enviadas al cliente.", features.size());
            return ResponseEntity.ok(features);

        } catch (Exception e) {
            logger.error("Error al obtener las características: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al obtener las características: " + e.getMessage());
        }
    }

    // ================================
    // CREAR NUEVA FEATURE
    // ================================
    @PostMapping
    public ResponseEntity<?> createFeature(@RequestBody Feature feature) {
        logger.info("🆕 Solicitud recibida para crear una nueva característica: {}", feature.getName());

        try {
            Feature savedFeature = featureService.saveFeature(feature);
            logger.info("Característica '{}' creada exitosamente con ID={}", savedFeature.getName(), savedFeature.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(savedFeature);

        } catch (IllegalArgumentException e) {
            logger.warn("Error de validación al crear característica '{}': {}", feature.getName(), e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());

        } catch (RuntimeException e) {
            logger.warn("Conflicto al crear característica '{}': {}", feature.getName(), e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error inesperado al crear característica '{}': {}", feature.getName(), e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al crear la característica: " + e.getMessage());
        }
    }

    // ================================
    // ELIMINAR FEATURE POR ID
    // ================================
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteFeature(@PathVariable Long id) {
        logger.info("Solicitud recibida para eliminar característica con ID={}", id);

        try {
            featureService.deleteFeature(id);
            logger.info("Característica con ID={} eliminada correctamente.", id);
            return ResponseEntity.ok("Característica eliminada exitosamente");

        } catch (RuntimeException e) {
            logger.warn("Característica con ID={} no encontrada: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error al eliminar característica con ID={}: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al eliminar la característica: " + e.getMessage());
        }
    }
}
