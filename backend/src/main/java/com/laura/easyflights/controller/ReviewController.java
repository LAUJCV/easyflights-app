package com.laura.easyflights.controller;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.laura.easyflights.model.Review;
import com.laura.easyflights.service.ReviewService;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "http://localhost:3000")
public class ReviewController {

    private static final Logger logger = LoggerFactory.getLogger(ReviewController.class);

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    // ================================
    // GUARDAR REVIEW
    // ================================
    @PostMapping("/{productId}/user/{userId}")
    public ResponseEntity<?> saveReview(
            @PathVariable Long productId,
            @PathVariable Long userId,
            @RequestBody Map<String, Object> body) {

        logger.info("Solicitud recibida para guardar reseña del usuario ID={} en producto ID={}", userId, productId);

        try {
            // Validación de campos requeridos
            if (body == null || !body.containsKey("rating") || !body.containsKey("comment")) {
                logger.warn("Solicitud inválida: faltan campos obligatorios 'rating' o 'comment' para producto ID={}", productId);
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Faltan campos obligatorios: rating y comment");
            }

            int rating = (int) body.get("rating");
            String comment = (String) body.get("comment");

            logger.info("Guardando reseña con rating={} y comentario='{}' para producto ID={} y usuario ID={}", 
                    rating, comment, productId, userId);

            Review savedReview = reviewService.saveReview(productId, userId, rating, comment);

            logger.info("Reseña creada exitosamente con ID={} para el producto ID={}", 
                    savedReview.getId(), productId);

            return ResponseEntity.status(HttpStatus.CREATED).body(savedReview);

        } catch (IllegalArgumentException e) {
            logger.warn("Error de validación al guardar reseña para producto ID={}: {}", productId, e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());

        } catch (RuntimeException e) {
            logger.warn("Recurso no encontrado al guardar reseña (producto ID={}, usuario ID={}): {}", productId, userId, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error inesperado al guardar reseña del usuario ID={} en producto ID={}: {}", userId, productId, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al guardar la reseña: " + e.getMessage());
        }
    }

    // ================================
    // OBTENER REVIEWS POR PRODUCTO
    // ================================
    @GetMapping("/product/{productId}")
    public ResponseEntity<?> getReviews(@PathVariable Long productId) {
        logger.info("Solicitud recibida para obtener reseñas del producto con ID={}", productId);

        try {
            List<Review> reviews = reviewService.findReviewsByProduct(productId);

            if (reviews.isEmpty()) {
                logger.info("El producto con ID={} no tiene reseñas registradas.", productId);
                return ResponseEntity.status(HttpStatus.NO_CONTENT)
                        .body("No existen reseñas para este producto.");
            }

            logger.info("Se encontraron {} reseñas para el producto ID={}.", reviews.size(), productId);
            return ResponseEntity.ok(reviews);

        } catch (RuntimeException e) {
            logger.warn("Producto con ID={} no encontrado al intentar obtener reseñas: {}", productId, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error al obtener reseñas del producto ID={}: {}", productId, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al obtener las reseñas: " + e.getMessage());
        }
    }
}
