
package com.restaurant.restaurant_reservation.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.restaurant.restaurant_reservation.entity.Reservation;
import com.restaurant.restaurant_reservation.entity.ReservationStatus;
import com.restaurant.restaurant_reservation.repository.ReservationRepository;

@Service
public class ReservationExpiryService {

    private final ReservationRepository reservationRepository;

    public ReservationExpiryService(
            ReservationRepository reservationRepository) {
        this.reservationRepository = reservationRepository;
    }

    @Transactional
    @Scheduled(fixedDelay = 60000)
    public void expireOverdueReservations() {

        LocalDateTime now = LocalDateTime.now();

        List<Reservation> reservations =
                reservationRepository.findByStatus(
                        ReservationStatus.BOOKED);

        for (Reservation reservation : reservations) {

            LocalDateTime expiryTime = LocalDateTime.of(
                    reservation.getReservationDate(),
                    reservation.getStartTime()
            ).plusMinutes(15);

            if (!now.isBefore(expiryTime)) {
                reservation.setStatus(ReservationStatus.EXPIRED);
                reservationRepository.save(reservation);
            }
        }
    }
}
