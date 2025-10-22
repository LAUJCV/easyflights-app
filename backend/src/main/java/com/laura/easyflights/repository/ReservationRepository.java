package com.laura.easyflights.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.laura.easyflights.model.Reservation;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    // Listar reservas de un usuario ordenadas por fecha
    List<Reservation> findByUserIdOrderByStartDateDesc(Long userId);

    // Buscar reservas por producto y rango de fechas (para validar solapamientos)
    List<Reservation> findByProductIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            Long productId, LocalDate endDate, LocalDate startDate);

    // Verificar si el usuario ya tiene una reserva en un producto
    boolean existsByUserIdAndProductId(Long userId, Long productId);

    // NUEVO → obtener todas las reservas de ese usuario y producto
    List<Reservation> findByUserIdAndProductId(Long userId, Long productId);

}
