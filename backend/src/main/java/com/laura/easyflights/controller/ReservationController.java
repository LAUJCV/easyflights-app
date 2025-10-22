package com.laura.easyflights.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.laura.easyflights.dto.ReservationCreateRequest;
import com.laura.easyflights.dto.ReservationSummaryResponse;
import com.laura.easyflights.service.ReservationService;

@RestController
@RequestMapping("/api/reservations")
@CrossOrigin(origins = "http://localhost:3000")
public class ReservationController {

    private static final Logger logger = LoggerFactory.getLogger(ReservationController.class);
    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    // ================================
    // CREAR RESERVA
    // ================================
    @PostMapping
    public ResponseEntity<ReservationSummaryResponse> createReservation(@RequestBody ReservationCreateRequest req) {
        logger.info("Solicitud recibida para crear reserva: usuario ID={}, producto ID={}", req.userId(), req.productId());

        ReservationSummaryResponse response = reservationService.createReservation(req);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // ================================
    // OBTENER RESERVAS POR USUARIO
    // ================================
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ReservationSummaryResponse>> getUserReservations(@PathVariable Long userId) {
        logger.info("Consultando reservas del usuario ID={}", userId);

        List<ReservationSummaryResponse> reservations = reservationService.getReservationsByUser(userId);
        if (reservations.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(reservations);
    }
}
