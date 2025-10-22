package com.laura.easyflights.controller;

import java.time.LocalDate;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.laura.easyflights.dto.AvailabilityRequest;
import com.laura.easyflights.dto.AvailabilityResponse;
import com.laura.easyflights.service.AvailabilityService;

@RestController
@RequestMapping("/api/availability")
@CrossOrigin(origins = "http://localhost:3000")
public class AvailabilityController {

    private static final Logger logger = LoggerFactory.getLogger(AvailabilityController.class);
    private final AvailabilityService service;

    public AvailabilityController(AvailabilityService service) {
        this.service = service;
    }

    // ===========================================
    // CONSULTAR DISPONIBILIDAD (por producto)
    // ===========================================
    @GetMapping("/product/{productId}")
    public ResponseEntity<AvailabilityResponse> checkAvailability(
            @PathVariable Long productId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        logger.info("🔎 Verificando disponibilidad del producto ID={} entre {} y {}", productId, startDate, endDate);

        if (productId == null) {
            logger.warn("ID del producto no proporcionado en la solicitud.");
            throw new IllegalArgumentException("Debe proporcionar el ID del producto.");
        }

        AvailabilityResponse response = service.check(productId, startDate, endDate);

        if (!response.isAvailable()) {
            logger.info("El producto {} no está disponible en el rango de fechas indicado.", productId);
            return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
        }

        logger.info("El producto {} está disponible en el rango indicado.", productId);
        return ResponseEntity.ok(response);
    }

    // ===========================================
    // PRE-RESERVA (solo valida rango, sin usuario)
    // ===========================================
    @PostMapping("/pre-reserve")
    public ResponseEntity<AvailabilityResponse> preReserve(@RequestBody AvailabilityRequest req) {

        logger.info("📝 Validando pre-reserva para el producto ID={} entre {} y {}",
                req != null ? req.productId() : null,
                req != null ? req.startDate() : null,
                req != null ? req.endDate() : null);

        if (req == null || req.productId() == null) {
            logger.warn("Solicitud inválida: producto o fechas no proporcionadas.");
            throw new IllegalArgumentException("Debe proporcionar el producto y las fechas.");
        }

        AvailabilityResponse response = service.check(req.productId(), req.startDate(), req.endDate());

        if (!response.isAvailable()) {
            logger.info("Pre-reserva rechazada: producto ID={} no disponible.", req.productId());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
        }

        logger.info("Pre-reserva válida para producto ID={}", req.productId());
        return ResponseEntity.ok(response);
    }
}
