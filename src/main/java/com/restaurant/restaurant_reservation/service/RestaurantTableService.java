
package com.restaurant.restaurant_reservation.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.restaurant.restaurant_reservation.entity.Reservation;
import com.restaurant.restaurant_reservation.entity.ReservationStatus;
import com.restaurant.restaurant_reservation.entity.RestaurantTable;
import com.restaurant.restaurant_reservation.entity.TableStatus;
import com.restaurant.restaurant_reservation.repository.ReservationRepository;
import com.restaurant.restaurant_reservation.repository.RestaurantTableRepository;

@Service
public class RestaurantTableService {

    private final RestaurantTableRepository tableRepository;
    private final ReservationRepository reservationRepository;

    public RestaurantTableService(
            RestaurantTableRepository tableRepository,
            ReservationRepository reservationRepository) {

        this.tableRepository = tableRepository;
        this.reservationRepository = reservationRepository;
    }

    public List<RestaurantTable> getAllTables() {
        return tableRepository.findAll();
    }

    public List<RestaurantTable> getAvailableTables() {
        return tableRepository.findByStatus(TableStatus.AVAILABLE);
    }

    public List<RestaurantTable> getTablesNeedingCleaning() {
        return tableRepository.findByStatus(TableStatus.CLEANING);
    }

    public List<Reservation> getReservationsForCleaning() {
        return reservationRepository.findReservationsForCleaning(
                ReservationStatus.COMPLETED,
                TableStatus.CLEANING
        );
    }

    public List<RestaurantTable> getTablesByCapacity(Integer capacity) {
        return tableRepository.findByCapacityGreaterThanEqual(capacity);
    }
}
