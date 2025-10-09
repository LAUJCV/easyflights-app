package com.laura.easyflights.service;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.laura.easyflights.model.Product;
import com.laura.easyflights.model.Review;
import com.laura.easyflights.model.User;
import com.laura.easyflights.repository.ProductRepository;
import com.laura.easyflights.repository.ReviewRepository;
import com.laura.easyflights.repository.UserRepository;

@Service
public class ReviewService {

    private static final Logger logger = LoggerFactory.getLogger(ReviewService.class);

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public ReviewService(ReviewRepository reviewRepository,
                         ProductRepository productRepository,
                         UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    // ======================================
    // GUARDAR REVIEW CON VALIDACIONES
    // ======================================
    public Review saveReview(Long productId, Long userId, int rating, String comment) {
        logger.info("Intentando guardar reseña para producto ID={} por usuario ID={}", productId, userId);

        if (rating < 1 || rating > 5) {
            logger.warn("Calificación inválida ({}) para producto ID={} y usuario ID={}", rating, productId, userId);
            throw new IllegalArgumentException("La calificación debe estar entre 1 y 5 estrellas");
        }
        if (comment == null || comment.trim().isEmpty()) {
            logger.warn("Comentario vacío detectado para usuario ID={} y producto ID={}", userId, productId);
            throw new IllegalArgumentException("El comentario no puede estar vacío");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> {
                    logger.error("Producto no encontrado con ID={}", productId);
                    return new RuntimeException("Producto no encontrado");
                });

        User user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    logger.error("Usuario no encontrado con ID={}", userId);
                    return new RuntimeException("Usuario no encontrado");
                });

        // Evitar reseñas duplicadas
        List<Review> existing = reviewRepository.findByProduct(product);
        boolean alreadyReviewed = existing.stream()
                .anyMatch(r -> r.getUser().getId().equals(userId));

        if (alreadyReviewed) {
            logger.warn("El usuario ID={} ya dejó una reseña para el producto ID={}", userId, productId);
            throw new IllegalArgumentException("Este usuario ya ha dejado una reseña para este producto");
        }

        Review review = new Review(rating, comment, product, user);
        Review saved = reviewRepository.save(review);

        logger.info("Reseña guardada exitosamente con ID={} para producto '{}'", saved.getId(), product.getName());
        return saved;
    }

    // ======================================
    // CONSULTAR REVIEWS POR PRODUCTO
    // ======================================
    public List<Review> findReviewsByProduct(Long productId) {
        logger.info("Consultando reseñas para producto ID={}", productId);

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> {
                    logger.error("Producto no encontrado con ID={}", productId);
                    return new RuntimeException("Producto no encontrado");
                });

        List<Review> reviews = reviewRepository.findByProduct(product);

        if (reviews.isEmpty()) {
            logger.warn("No existen reseñas para el producto '{}'", product.getName());
            throw new RuntimeException("Este producto no tiene reseñas aún");
        }

        logger.info("Se encontraron {} reseñas para el producto '{}'", reviews.size(), product.getName());
        return reviews;
    }
}
