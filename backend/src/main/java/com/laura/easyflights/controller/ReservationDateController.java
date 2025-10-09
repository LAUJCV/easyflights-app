package com.laura.easyflights.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.laura.easyflights.model.ReservationDate;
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

    // =====================================
    // OBTENER FECHAS RESERVADAS DE UN PRODUCTO
    // =====================================
    @GetMapping("/{id}/reserved-dates")
    public ResponseEntity<?> getReservedDates(@PathVariable Long id) {
        logger.info("Solicitud recibida para obtener fechas reservadas del producto con ID={}", id);

        try {
            List<ReservationDate> dates = reservationDateService.findProductById(id);

            if (dates.isEmpty()) {
                logger.info("El producto con ID={} no tiene fechas reservadas.", id);
                return ResponseEntity.noContent().build();
            }

            List<String> formattedDates = dates.stream()
                    .map(d -> d.getDate().toString())
                    .collect(Collectors.toList());

            logger.info("Se encontraron {} fechas reservadas para el producto con ID={}.", formattedDates.size(), id);
            return ResponseEntity.ok(formattedDates);

        } catch (Exception e) {
            logger.error("Error al obtener fechas reservadas del producto ID={}: {}", id, e.getMessage());
            return ResponseEntity.internalServerError()
                    .body("Error al obtener las fechas reservadas: " + e.getMessage());
        }
    }

    // =====================================
    // AGREGAR NUEVA FECHA DE RESERVACIÓN
    // =====================================
    @PostMapping("/{id}/reserved-dates")
    public ResponseEntity<?> addReservationDate(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        logger.info("Solicitud para agregar fecha de reserva al producto ID={} con payload={}", id, payload);

        try {
            String dateString = payload.get("date");
            Long userId = Long.parseLong(payload.get("userId"));
            LocalDate date = LocalDate.parse(dateString);

            reservationDateService.addReservationDate(id, userId, date);

            logger.info("Fecha {} agregada correctamente al producto ID={} por el usuario ID={}", date, id, userId);
            return ResponseEntity.ok("Fecha agregada exitosamente");

        } catch (Exception e) {
            logger.error("Error al crear fecha de reserva para producto ID={}: {}", id, e.getMessage());
            return ResponseEntity.badRequest().body("Error al crear la fecha: " + e.getMessage());
        }
    }

    // =====================================
    // ELIMINAR FECHA POR ID
    // =====================================
    @DeleteMapping("/reserved-dates/{id}")
    public ResponseEntity<?> deleteById(@PathVariable Long id) {
        logger.info("Solicitud recibida para eliminar fecha de reserva con ID={}", id);

        try {
            reservationDateService.deleteById(id);
            logger.info("Fecha de reserva con ID={} eliminada correctamente.", id);
            return ResponseEntity.ok("Fecha eliminada correctamente");

        } catch (RuntimeException e) {
            logger.warn("No se encontró la fecha de reserva con ID={}: {}", id, e.getMessage());
            return ResponseEntity.notFound().build();

        } catch (Exception e) {
            logger.error("Error al eliminar la fecha con ID={}: {}", id, e.getMessage());
            return ResponseEntity.internalServerError()
                    .body("Error al eliminar la fecha: " + e.getMessage());
        }
    }

    // =====================================
    // VALIDAR SI EL USUARIO TIENE RESERVA EN UN PRODUCTO
    // =====================================
    @GetMapping("/has-reserved")
    public ResponseEntity<?> hasUserReservedProduct(@RequestParam Long userId, @RequestParam Long productId) {
        logger.info("Verificando si el usuario ID={} tiene reserva para el producto ID={}", userId, productId);

        try {
            boolean hasReserved = reservationDateService.userHasReservation(userId, productId);
            logger.info("Resultado de la verificación: usuario ID={} -> {}", userId, hasReserved ? "tiene reserva" : "no tiene reserva");
            return ResponseEntity.ok(hasReserved);

        } catch (Exception e) {
            logger.error("Error al verificar reserva del usuario ID={} y producto ID={}: {}", userId, productId, e.getMessage());
            return ResponseEntity.internalServerError()
                    .body("Error al verificar la reserva: " + e.getMessage());
        }
    }

    // =====================================
    // OBTENER FECHA DE RESERVA POR USUARIO Y PRODUCTO
    // =====================================
    @GetMapping("/reservation-date")
    public ResponseEntity<?> getUserReservationDate(@RequestParam Long userId, @RequestParam Long productId) {
        logger.info("Obteniendo fecha de reserva del usuario ID={} para el producto ID={}", userId, productId);

        try {
            return reservationDateService.findReservationByUserAndProduct(userId, productId)
                    .map(r -> {
                        logger.info("Fecha de reserva encontrada para usuario ID={} y producto ID={}: {}", userId, productId, r.getDate());
                        return ResponseEntity.ok(r.getDate().toString());
                    })
                    .orElseGet(() -> {
                        logger.warn("No se encontró ninguna fecha de reserva para usuario ID={} y producto ID={}", userId, productId);
                        return ResponseEntity.notFound().build();
                    });
        } catch (Exception e) {
            logger.error("Error al obtener la fecha de reserva para usuario ID={} y producto ID={}: {}", userId, productId, e.getMessage());
            return ResponseEntity.internalServerError()
                    .body("Error al obtener la fecha de reserva: " + e.getMessage());
        }
    }
}
