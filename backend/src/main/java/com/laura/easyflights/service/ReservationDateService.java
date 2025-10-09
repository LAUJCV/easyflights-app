package com.laura.easyflights.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.laura.easyflights.model.Product;
import com.laura.easyflights.model.ReservationDate;
import com.laura.easyflights.model.User;
import com.laura.easyflights.repository.ProductRepository;
import com.laura.easyflights.repository.ReservationDateRepository;
import com.laura.easyflights.repository.UserRepository;

@Service
public class ReservationDateService {

    private static final Logger logger = LoggerFactory.getLogger(ReservationDateService.class);

    private final ReservationDateRepository reservationDateRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public ReservationDateService(ReservationDateRepository reservationDateRepository,
                                  ProductRepository productRepository,
                                  UserRepository userRepository) {
        this.reservationDateRepository = reservationDateRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    // ====================================
    // ENCONTRAR PRODUCTO POR ID
    // ====================================
    public List<ReservationDate> findProductById(Long productId) {
        logger.info("Buscando fechas reservadas para el producto con ID={}", productId);
        List<ReservationDate> dates = reservationDateRepository.findByProductId(productId);
        logger.info("Se encontraron {} fechas reservadas para el producto {}", dates.size(), productId);
        return dates;
    }

    // ====================================
    // GUARDAR NUEVA FECHA DE RESERVACIÓN
    // ====================================
    public ReservationDate addReservationDate(Long productId, Long userId, LocalDate date) {
        logger.info("Creando nueva reserva para producto ID={} y usuario ID={} en fecha={}", productId, userId, date);

        if (date == null) {
            logger.warn("Fecha nula en intento de reserva: producto ID={}, usuario ID={}", productId, userId);
            throw new IllegalArgumentException("La fecha no puede ser nula");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> {
                    logger.error("Producto no encontrado con ID={}", productId);
                    return new RuntimeException("Producto no encontrado con id: " + productId);
                });

        User user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    logger.error("Usuario no encontrado con ID={}", userId);
                    return new RuntimeException("Usuario no encontrado");
                });

        boolean exists = reservationDateRepository.existsByProductAndUser(product, user);
        if (exists) {
            logger.warn("El usuario ID={} ya tiene una reserva para el producto ID={}", userId, productId);
            throw new RuntimeException("El usuario ya tiene una reserva para este producto");
        }

        ReservationDate reservationDate = new ReservationDate();
        reservationDate.setDate(date);
        reservationDate.setProduct(product);
        reservationDate.setUser(user);

        ReservationDate saved = reservationDateRepository.save(reservationDate);
        logger.info("Reserva creada exitosamente con ID={} para el producto {}", saved.getId(), productId);
        return saved;
    }

    // ====================================
    // GUARDAR FECHA DIRECTAMENTE
    // ====================================
    public ReservationDate saveDate(ReservationDate reservationDate) {
        logger.info("Guardando fecha de reserva manualmente para el producto ID={}", 
                    reservationDate.getProduct().getId());
        return reservationDateRepository.save(reservationDate);
    }

    // ====================================
    // ELIMINAR FECHA POR ID
    // ====================================
    public void deleteById(Long id) {
        logger.info("Eliminando fecha de reserva con ID={}", id);
        reservationDateRepository.deleteById(id);
        logger.info("Fecha de reserva con ID={} eliminada correctamente", id);
    }

    // ====================================
    // LISTAR TODAS LAS FECHAS DE RESERVACIÓN
    // ====================================
    public List<ReservationDate> findAllDates() {
        logger.info("Listando todas las fechas de reservación existentes...");
        List<ReservationDate> dates = reservationDateRepository.findAll();
        logger.info("Se encontraron {} fechas en total", dates.size());
        return dates;
    }

    // ====================================
    // VALIDAR SI EL USUARIO YA RESERVÓ UN PRODUCTO
    // ====================================
    public boolean userHasReservation(Long userId, Long productId) {
        boolean hasReservation = reservationDateRepository.existsByUserIdAndProductId(userId, productId);
        logger.info("¿El usuario ID={} tiene reserva para el producto ID={}? {}", 
                    userId, productId, hasReservation);
        return hasReservation;
    }

    // ====================================
    // OBTENER FECHAS RESERVADAS POR USUARIO Y PRODUCTO
    // ====================================
    public List<LocalDate> getReservedDatesForUserAndProduct(Long userId, Long productId) {
        logger.info("Consultando fechas reservadas para usuario ID={} y producto ID={}", userId, productId);
        List<ReservationDate> reservations = reservationDateRepository.findByUserIdAndProductId(userId, productId);
        List<LocalDate> reservedDates = reservations.stream()
                .map(ReservationDate::getDate)
                .collect(Collectors.toList());
        logger.info("Se encontraron {} fechas reservadas para el usuario {}", reservedDates.size(), userId);
        return reservedDates;
    }

    // ====================================
    // BUSCAR RESERVA OPCIONAL POR USUARIO Y PRODUCTO
    // ====================================
    public Optional<ReservationDate> findReservationByUserAndProduct(Long userId, Long productId) {
        logger.info("Buscando reserva específica para usuario ID={} y producto ID={}", userId, productId);
        Optional<ReservationDate> reservation = reservationDateRepository.findOptionalByUserIdAndProductId(userId, productId);
        if (reservation.isPresent()) {
            logger.info("Reserva encontrada con ID={}", reservation.get().getId());
        } else {
            logger.warn("No se encontró ninguna reserva para el usuario ID={} y producto ID={}", userId, productId);
        }
        return reservation;
    }
}
