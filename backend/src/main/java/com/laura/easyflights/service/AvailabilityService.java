package com.laura.easyflights.service;

import java.time.LocalDate;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.laura.easyflights.dto.AvailabilityResponse;
import com.laura.easyflights.model.ReservationDate;
import com.laura.easyflights.repository.ReservationDateRepository;
import com.laura.easyflights.repository.ReservationRepository;

@Service
public class AvailabilityService {

    private static final Logger logger = LoggerFactory.getLogger(AvailabilityService.class);

    private final ReservationRepository reservations;
    private final ReservationDateRepository dates;

    public AvailabilityService(ReservationRepository reservations,
                               ReservationDateRepository dates) {
        this.reservations = reservations;
        this.dates = dates;
    }

    // ================================
    // Verificar disponibilidad real
    // ================================
    public AvailabilityResponse check(Long productId, LocalDate start, LocalDate end) {
        logger.info("Verificando disponibilidad para productoId={} entre {} y {}", productId, start, end);

        if (productId == null) {
            logger.warn("Verificación fallida: productId es nulo.");
            throw new IllegalArgumentException("El ID del producto es obligatorio.");
        }
        if (start == null || end == null) {
            logger.warn("Verificación fallida: fechas de inicio o fin nulas (start={}, end={})", start, end);
            throw new IllegalArgumentException("Debe indicar la fecha de inicio y fin.");
        }
        if (end.isBefore(start)) {
            logger.warn("Verificación fallida: rango inválido (start={}, end={})", start, end);
            throw new IllegalArgumentException("El rango de fechas es inválido.");
        }

        // Buscar solapamientos con reservas existentes
        var overlaps = reservations.findByProductIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                productId, end, start);
        if (!overlaps.isEmpty()) {
            logger.info("Conflicto detectado: {} reservas existentes para el productoId={} en el rango solicitado.", overlaps.size(), productId);
            return new AvailabilityResponse(false, List.of(), "Ya existe una reserva en ese rango.");
        }

        // Revisar días bloqueados
        var blockedDays = dates.findByProductIdAndDateBetween(productId, start, end)
                .stream()
                .map(ReservationDate::getDate)
                .toList();

        if (!blockedDays.isEmpty()) {
            logger.info("ProductoId={} tiene {} días bloqueados en el rango {} - {}", productId, blockedDays.size(), start, end);
            return new AvailabilityResponse(false, blockedDays, "Hay días no disponibles en el rango.");
        }

        logger.info("ProductoId={} disponible entre {} y {}", productId, start, end);
        return new AvailabilityResponse(true, List.of(), "Disponible.");
    }
}
