
package com.restaurant.restaurant_reservation.repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.restaurant.restaurant_reservation.entity.Reservation;
import com.restaurant.restaurant_reservation.entity.ReservationStatus;
import com.restaurant.restaurant_reservation.entity.TableStatus;

public interface ReservationRepository
        extends JpaRepository<Reservation, Integer> {

    @Query("""
        SELECT COUNT(r) > 0
        FROM Reservation r
        WHERE r.restaurantTable.tableId = :tableId
        AND r.reservationDate = :date
        AND r.status IN :statuses
        AND r.startTime < :endTime
        AND r.endTime > :startTime
    """)
    boolean existsOverlappingReservation(
            @Param("tableId") Integer tableId,
            @Param("date") LocalDate date,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime,
            @Param("statuses") List<ReservationStatus> statuses
    );

    List<Reservation> findByStatus(ReservationStatus status);
    List<Reservation> findByReservationDate(LocalDate reservationDate);

    List<Reservation> findByRestaurantTable_TableIdAndStatusIn(
        Integer tableId,
        List<ReservationStatus> statuses
    );

List<Reservation> findByCustomer_CustomerIdOrderByReservationDateDescStartTimeDesc(
        Integer customerId
);


@Query("""
    SELECT r FROM Reservation r
    WHERE r.status = :reservationStatus
    AND r.restaurantTable.status = :tableStatus
    AND r.actualDepartureTime = (
        SELECT MAX(r2.actualDepartureTime)
        FROM Reservation r2
        WHERE r2.restaurantTable = r.restaurantTable
        AND r2.status = :reservationStatus
        AND r2.restaurantTable.status = :tableStatus
    )
    ORDER BY r.actualDepartureTime ASC
""")

List<Reservation> findReservationsForCleaning(
        @Param("reservationStatus") ReservationStatus reservationStatus,
        @Param("tableStatus") TableStatus tableStatus
);

}