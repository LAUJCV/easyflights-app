package com.laura.easyflights.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.laura.easyflights.controller.EmailServer;
import com.laura.easyflights.dto.ReservationCreateRequest;
import com.laura.easyflights.dto.ReservationSummaryResponse;
import com.laura.easyflights.model.*;
import com.laura.easyflights.repository.*;

import jakarta.mail.MessagingException;
import jakarta.transaction.Transactional;

@Service
public class ReservationService {

    private static final Logger logger = LoggerFactory.getLogger(ReservationService.class);

    private final ReservationRepository reservationRepository;
    private final ReservationDateRepository reservationDateRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final EmailServer emailService;

    public ReservationService(
            ReservationRepository reservationRepository,
            ReservationDateRepository reservationDateRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            EmailServer emailService) {
        this.reservationRepository = reservationRepository;
        this.reservationDateRepository = reservationDateRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    // ==========================================
    // CREAR UNA NUEVA RESERVA (CON VALIDACIONES)
    // ==========================================
    @Transactional
    public ReservationSummaryResponse create(ReservationCreateRequest req) {
        logger.info("Iniciando creación de reserva para usuario ID={} y producto ID={}", req.userId(), req.productId());

        // Validar campos obligatorios
        if (req.productId() == null || req.userId() == null ||
                req.startDate() == null || req.endDate() == null) {
            logger.warn("Solicitud de reserva con datos incompletos: {}", req);
            throw new IllegalArgumentException("Faltan datos obligatorios para crear la reserva");
        }

        LocalDate start = req.startDate();
        LocalDate end = req.endDate();

        if (end.isBefore(start)) {
            logger.warn("Fecha de fin {} anterior a la de inicio {}", end, start);
            throw new IllegalArgumentException("La fecha de fin no puede ser anterior a la fecha de inicio");
        }

        // Buscar producto y usuario
        Product product = productRepository.findById(req.productId())
                .orElseThrow(() -> {
                    logger.error("Producto no encontrado con ID={}", req.productId());
                    return new RuntimeException("Producto no encontrado");
                });

        User user = userRepository.findById(req.userId())
                .orElseThrow(() -> {
                    logger.error("Usuario no encontrado con ID={}", req.userId());
                    return new RuntimeException("Usuario no encontrado");
                });

        logger.info("Validando solapamientos y disponibilidad para producto '{}' entre {} y {}",
                product.getName(), start, end);

        // Validar solapamientos
        var overlapping = reservationRepository
                .findByProductIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(product.getId(), end, start);

        if (!overlapping.isEmpty()) {
            logger.warn("El producto '{}' ya tiene reservas en el rango solicitado", product.getName());
            throw new IllegalArgumentException("El producto ya está reservado en ese rango de fechas");
        }

        // Validar días bloqueados
        boolean blocked = reservationDateRepository.existsByProductIdAndDateBetween(product.getId(), start, end);
        if (blocked) {
            logger.warn("Existen días bloqueados para el producto '{}' en el rango {} - {}", product.getName(), start, end);
            throw new IllegalArgumentException("Existen días no disponibles en el rango seleccionado");
        }

        // Crear reserva
        logger.info("Creando reserva para el usuario '{}' y producto '{}'", user.getEmail(), product.getName());
        Reservation reservation = new Reservation();
        reservation.setProduct(product);
        reservation.setUser(user);
        reservation.setStartDate(start);
        reservation.setEndDate(end);
        reservation.setStatus(ReservationStatus.CONFIRMED);
        reservation = reservationRepository.save(reservation);
        logger.info("Reserva creada exitosamente con ID={}", reservation.getId());

        // Guardar días individuales
        logger.info("Registrando fechas individuales de la reserva...");
        List<ReservationDate> reservationDates = new ArrayList<>();
        for (LocalDate d = start; !d.isAfter(end); d = d.plusDays(1)) {
            ReservationDate date = new ReservationDate();
            date.setDate(d);
            date.setProduct(product);
            date.setUser(user);
            reservationDates.add(date);
        }
        reservationDateRepository.saveAll(reservationDates);
        logger.info("Se guardaron {} días asociados a la reserva ID={}", reservationDates.size(), reservation.getId());

        // Enviar correo de confirmación
        try {
            logger.info("Enviando correo de confirmación de reserva a '{}'", user.getEmail());
            emailService.sendReservationEmail(
                    user.getEmail(),
                    user.getFirstName() + " " + user.getLastName(),
                    product.getName(),
                    reservation.getStartDate().toString(),
                    reservation.getEndDate().toString(),
                    reservation.getStatus().name());
            logger.info("Correo de confirmación enviado correctamente a {}", user.getEmail());
        } catch (MessagingException e) {
            logger.error("No se pudo enviar el correo al usuario {}: {}", user.getEmail(), e.getMessage());
        }

        return new ReservationSummaryResponse(
                reservation.getId(),
                product.getId(),
                product.getName(),
                user.getId(),
                reservation.getStartDate(),
                reservation.getEndDate(),
                reservation.getStatus().name(),
                "Reserva creada exitosamente",
                reservation.getNotes(),
                reservation.getPassengers());
    }

    // ==========================================
    // OBTENER RESERVAS DE UN USUARIO
    // ==========================================
    public List<ReservationSummaryResponse> getReservationsByUser(Long userId) {
        logger.info("Consultando reservas del usuario ID={}", userId);

        if (userId == null) {
            logger.warn("ID de usuario nulo al intentar obtener reservas");
            throw new IllegalArgumentException("El ID de usuario no puede ser nulo");
        }

        var userReservations = reservationRepository.findByUserIdOrderByStartDateDesc(userId);

        if (userReservations.isEmpty()) {
            logger.warn("El usuario ID={} no tiene reservas registradas", userId);
            throw new RuntimeException("El usuario no tiene reservas registradas");
        }

        logger.info("Se encontraron {} reservas para el usuario {}", userReservations.size(), userId);
        return userReservations.stream().map(r -> new ReservationSummaryResponse(
                r.getId(),
                r.getProduct().getId(),
                r.getProduct().getName(),
                r.getUser().getId(),
                r.getStartDate(),
                r.getEndDate(),
                r.getStatus().name(),
                "Reserva de " + r.getProduct().getName(),
                r.getNotes(),
                r.getPassengers())).toList();
    }
}
