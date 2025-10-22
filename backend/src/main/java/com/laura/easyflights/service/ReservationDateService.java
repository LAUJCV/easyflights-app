package com.laura.easyflights.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.laura.easyflights.model.ReservationDate;
import com.laura.easyflights.repository.ReservationDateRepository;
import com.laura.easyflights.repository.ProductRepository;

@Service
public class ReservationDateService {

    private static final Logger logger = LoggerFactory.getLogger(ReservationDateService.class);

    private final ReservationDateRepository reservationDateRepository;

    public ReservationDateService(ReservationDateRepository reservationDateRepository,
                                  ProductRepository productRepository) {
        this.reservationDateRepository = reservationDateRepository;

    }

    public ResponseEntity<List<String>> getReservedDatesForProduct(Long productId) {
        logger.info("Buscando fechas reservadas para el producto ID={}", productId);

        List<ReservationDate> dates = reservationDateRepository.findByProductId(productId);
        if (dates.isEmpty()) {
            logger.info("El producto ID={} no tiene fechas reservadas.", productId);
            return ResponseEntity.noContent().build();
        }

        List<String> formattedDates = dates.stream()
                .map(d -> d.getDate().toString())
                .collect(Collectors.toList());

        logger.info("Se encontraron {} fechas reservadas para el producto ID={}.", formattedDates.size(), productId);
        return ResponseEntity.ok(formattedDates);
    }

    public ResponseEntity<String> rejectManualDateCreation() {
        logger.warn("Intento de creación manual de fecha de reserva detectado.");
        throw new UnsupportedOperationException(
                "No se permite crear fechas manualmente. Use /api/reservations para crear reservas completas.");
    }

    public ResponseEntity<String> deleteReservationDateById(Long id) {
        logger.info("Eliminando fecha de reserva con ID={}", id);
        reservationDateRepository.deleteById(id);
        logger.info("Fecha de reserva con ID={} eliminada correctamente.", id);
        return ResponseEntity.ok("Fecha eliminada correctamente");
    }

    public ResponseEntity<Boolean> hasUserReservedProduct(Long userId, Long productId) {
        if (userId == null || productId == null) {
            throw new IllegalArgumentException("Debe proporcionar los IDs del usuario y del producto.");
        }

        boolean hasReservation = reservationDateRepository.existsByUserIdAndProductId(userId, productId);
        logger.info("¿El usuario ID={} tiene reserva para el producto ID={}? {}", userId, productId, hasReservation);
        return ResponseEntity.ok(hasReservation);
    }

    public List<LocalDate> getReservedDatesForUserAndProduct(Long userId, Long productId) {
        logger.info("Consultando fechas reservadas para usuario ID={} y producto ID={}", userId, productId);
        List<ReservationDate> reservations = reservationDateRepository.findByUserIdAndProductId(userId, productId);
        return reservations.stream()
                .map(ReservationDate::getDate)
                .collect(Collectors.toList());
    }

    public Optional<ReservationDate> findReservationByUserAndProduct(Long userId, Long productId) {
        logger.info("Buscando reserva para usuario ID={} y producto ID={}", userId, productId);
        return reservationDateRepository.findOptionalByUserIdAndProductId(userId, productId);
    }
}
