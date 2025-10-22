package com.laura.easyflights.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.laura.easyflights.service.ReservationDateService;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "http://localhost:3000")
public class ReservationDateController {

    private static final Logger logger = LoggerFactory.getLogger(ReservationDateController.class);
    private final ReservationDateService reservationDateService;

    public ReservationDateController(ReservationDateService reservationDateService) {
        this.reservationDateService = reservationDateService;
    }

    @GetMapping("/{id}/reserved-dates")
    public ResponseEntity<List<String>> getReservedDates(@PathVariable Long id) {
        logger.info("Solicitud para obtener fechas reservadas del producto ID={}", id);
        return reservationDateService.getReservedDatesForProduct(id);
    }

    @PostMapping("/{id}/reserved-dates")
    public ResponseEntity<String> addReservationDate(@PathVariable Long id) {
        logger.warn("Intento de creación manual de fecha de reserva para producto ID={}", id);
        return reservationDateService.rejectManualDateCreation();
    }

    @DeleteMapping("/reserved-dates/{id}")
    public ResponseEntity<String> deleteById(@PathVariable Long id) {
        logger.info("Solicitud para eliminar fecha de reserva ID={}", id);
        return reservationDateService.deleteReservationDateById(id);
    }

    @GetMapping("/has-reserved")
    public ResponseEntity<Boolean> hasUserReservedProduct(
            @RequestParam Long userId,
            @RequestParam Long productId) {

        logger.info("Verificando si el usuario ID={} tiene reservas para el producto ID={}", userId, productId);
        return reservationDateService.hasUserReservedProduct(userId, productId);
    }
}
