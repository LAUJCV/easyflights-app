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
    public ResponseEntity<?> createReservation(@RequestBody ReservationCreateRequest req) {
        logger.info("Solicitud recibida para crear una nueva reserva del usuario ID={} para el producto ID={}", 
                req.userId(), req.productId());

        try {
            ReservationSummaryResponse response = reservationService.create(req);
            logger.info("Reserva creada exitosamente con ID={} para el usuario ID={}", 
                    response.reservationId(), req.userId());
            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (IllegalArgumentException e) {
            logger.warn("Error de validación al crear reserva (usuario ID={}): {}", req.userId(), e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());

        } catch (RuntimeException e) {
            logger.warn("Recurso no encontrado al crear reserva (usuario ID={}): {}", req.userId(), e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error inesperado al crear la reserva para el usuario ID={}: {}", req.userId(), e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al crear la reserva: " + e.getMessage());
        }
    }

    // ================================
    // OBTENER RESERVAS DE USUARIO
    // ================================
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserReservations(@PathVariable Long userId) {
        logger.info("Solicitud recibida para obtener reservas del usuario con ID={}", userId);

        try {
            List<ReservationSummaryResponse> reservations = reservationService.getReservationsByUser(userId);

            if (reservations.isEmpty()) {
                logger.info("El usuario con ID={} no tiene reservas registradas.", userId);
                return ResponseEntity.status(HttpStatus.NO_CONTENT)
                        .body("No se encontraron reservas para este usuario.");
            }

            logger.info("Se recuperaron {} reservas para el usuario ID={}.", reservations.size(), userId);
            return ResponseEntity.ok(reservations);

        } catch (RuntimeException e) {
            logger.warn("Usuario con ID={} no encontrado: {}", userId, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error al obtener reservas del usuario ID={}: {}", userId, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al obtener las reservas: " + e.getMessage());
        }
    }
}
