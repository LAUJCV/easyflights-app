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

    // ================================
    // CREAR NUEVA RESERVA
    // ================================
    @Transactional
    public ReservationSummaryResponse createReservation(ReservationCreateRequest req) {
        logger.info("Creando reserva para usuario ID={} y producto ID={}", req.userId(), req.productId());

        if (req.productId() == null || req.userId() == null || req.startDate() == null || req.endDate() == null) {
            throw new IllegalArgumentException("Faltan datos obligatorios para crear la reserva");
        }

        LocalDate start = req.startDate();
        LocalDate end = req.endDate();

        if (end.isBefore(start)) {
            throw new IllegalArgumentException("La fecha de fin no puede ser anterior a la de inicio");
        }

        Product product = productRepository.findById(req.productId())
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));
        User user = userRepository.findById(req.userId())
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        // Buscar si el usuario ya tiene una reserva futura para ese producto
        List<Reservation> existingReservations = reservationRepository.findByUserIdAndProductId(user.getId(),
                product.getId());
        if (!existingReservations.isEmpty()) {
            // Tomar la reserva más próxima en el futuro
            Reservation upcoming = existingReservations.stream()
                    .filter(r -> !r.getEndDate().isBefore(LocalDate.now()))
                    .findFirst()
                    .orElse(null);

            if (upcoming != null) {
                logger.info("El usuario ID={} ya tiene una reserva activa para el producto ID={} desde {} hasta {}",
                        user.getId(), product.getId(), upcoming.getStartDate(), upcoming.getEndDate());

                // Devolvemos la reserva existente en vez de lanzar error
                return new ReservationSummaryResponse(
                        upcoming.getId(),
                        product.getId(),
                        product.getName(),
                        user.getId(),
                        upcoming.getStartDate(),
                        upcoming.getEndDate(),
                        upcoming.getStatus().name(),
                        "YA_TIENE_RESERVA",
                        upcoming.getNotes(),
                        upcoming.getPassengers());
            }
        }

        // 🔒 Validar solapamientos
        var overlapping = reservationRepository.findByProductIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                product.getId(), end, start);
        if (!overlapping.isEmpty()) {
            throw new IllegalArgumentException("El producto ya está reservado en ese rango de fechas");
        }

        boolean blocked = reservationDateRepository.existsByProductIdAndDateBetween(product.getId(), start, end);
        if (blocked) {
            throw new IllegalArgumentException("Existen días no disponibles en el rango seleccionado");
        }

        // 🟢 Crear nueva reserva
        Reservation reservation = new Reservation();
        reservation.setProduct(product);
        reservation.setUser(user);
        reservation.setStartDate(start);
        reservation.setEndDate(end);
        reservation.setStatus(ReservationStatus.CONFIRMED);
        reservation = reservationRepository.save(reservation);

        // Guardar días
        List<ReservationDate> reservationDates = new ArrayList<>();
        for (LocalDate date = start; !date.isAfter(end); date = date.plusDays(1)) {
            ReservationDate rd = new ReservationDate();
            rd.setDate(date);
            rd.setProduct(product);
            rd.setUser(user);
            reservationDates.add(rd);
        }
        reservationDateRepository.saveAll(reservationDates);

        // 📧 Enviar correo (mantenemos esto igual)
        try {
            emailService.sendReservationEmail(
                    user.getEmail(),
                    user.getFirstName() + " " + user.getLastName(),
                    product.getName(),
                    reservation.getStartDate().toString(),
                    reservation.getEndDate().toString(),
                    reservation.getStatus().name());
        } catch (MessagingException e) {
            logger.error("Error al enviar correo: {}", e.getMessage());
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

    // ================================
    // OBTENER RESERVAS POR USUARIO
    // ================================
    public List<ReservationSummaryResponse> getReservationsByUser(Long userId) {
        if (userId == null) {
            throw new IllegalArgumentException("El ID de usuario no puede ser nulo");
        }

        var reservations = reservationRepository.findByUserIdOrderByStartDateDesc(userId);
        if (reservations.isEmpty()) {
            logger.info("El usuario ID={} no tiene reservas registradas", userId);
            return List.of();
        }

        return reservations.stream()
                .map(r -> new ReservationSummaryResponse(
                        r.getId(),
                        r.getProduct().getId(),
                        r.getProduct().getName(),
                        r.getUser().getId(),
                        r.getStartDate(),
                        r.getEndDate(),
                        r.getStatus().name(),
                        "Reserva de " + r.getProduct().getName(),
                        r.getNotes(),
                        r.getPassengers()))
                .toList();
    }
}
