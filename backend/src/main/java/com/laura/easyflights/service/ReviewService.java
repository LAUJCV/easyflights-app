package com.laura.easyflights.service;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.laura.easyflights.model.Product;
import com.laura.easyflights.model.Review;
import com.laura.easyflights.model.User;
import com.laura.easyflights.repository.ProductRepository;
import com.laura.easyflights.repository.ReviewRepository;
import com.laura.easyflights.repository.UserRepository;
import com.laura.easyflights.repository.ReservationRepository;

@Service
public class ReviewService {

    private static final Logger logger = LoggerFactory.getLogger(ReviewService.class);

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ReservationRepository reservationRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            ReservationRepository reservationRepository) {
        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.reservationRepository = reservationRepository;
    }

    // ======================================
    // GUARDAR REVIEW A PARTIR DEL BODY
    // ======================================
    public Review saveReviewFromBody(Long productId, Long userId, Map<String, Object> body) {
        logger.info("Procesando solicitud para crear reseña del usuario ID={} en producto ID={}", userId, productId);

        if (body == null || !body.containsKey("rating") || !body.containsKey("comment")) {
            throw new IllegalArgumentException("Faltan campos obligatorios: rating y comment");
        }

        Object ratingObj = body.get("rating");
        Object commentObj = body.get("comment");

        if (!(ratingObj instanceof Number) || !(commentObj instanceof String)) {
            throw new IllegalArgumentException("Los campos 'rating' y 'comment' tienen un formato inválido.");
        }

        int rating = ((Number) ratingObj).intValue();
        String comment = ((String) commentObj).trim();

        if (comment.isEmpty()) {
            throw new IllegalArgumentException("El comentario no puede estar vacío.");
        }

        return saveReview(productId, userId, rating, comment);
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

        // Validar que el usuario haya reservado este producto antes de reseñar
        boolean hasReservation = reservationRepository.existsByUserIdAndProductId(userId, productId);
        if (!hasReservation) {
            logger.warn("El usuario ID={} intentó reseñar el producto ID={} sin haberlo reservado", userId, productId);
            throw new IllegalArgumentException("Solo puedes calificar productos que hayas reservado previamente");
        }

        // Evitar reseñas duplicadas del mismo usuario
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
        } else {
            logger.info("Se encontraron {} reseñas para el producto '{}'", reviews.size(), product.getName());
        }

        return reviews;
    }
}
