package com.laura.easyflights.controller;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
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
    public ResponseEntity<Review> saveReview(
            @PathVariable Long productId,
            @PathVariable Long userId,
            @RequestBody Map<String, Object> body) {

        logger.info("Solicitud recibida para guardar reseña del usuario ID={} en producto ID={}", userId, productId);
        Review savedReview = reviewService.saveReviewFromBody(productId, userId, body);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedReview);
    }

    // ================================
    // OBTENER REVIEWS POR PRODUCTO
    // ================================
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<Review>> getReviews(@PathVariable Long productId) {
        logger.info("Solicitud recibida para obtener reseñas del producto con ID={}", productId);

        List<Review> reviews = reviewService.findReviewsByProduct(productId);

        if (reviews.isEmpty()) {
            logger.info("El producto con ID={} no tiene reseñas registradas.", productId);
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(reviews);
    }
}
