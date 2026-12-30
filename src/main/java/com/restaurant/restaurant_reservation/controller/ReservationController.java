
package com.restaurant.restaurant_reservation.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.restaurant.restaurant_reservation.dto.AvailabilityRequest;
import com.restaurant.restaurant_reservation.dto.ReservationRequest;
import com.restaurant.restaurant_reservation.entity.Reservation;
import com.restaurant.restaurant_reservation.entity.RestaurantTable;
import com.restaurant.restaurant_reservation.service.ReservationService;

@RestController
@CrossOrigin(origins = {"http://localhost:5173", "https://maison-table-two.vercel.app"})
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @GetMapping
    public List<Reservation> getAllReservations() {
        return reservationService.getAllReservations();
    }

    @PostMapping("/available-tables")
    public List<RestaurantTable> getAvailableTables(
            @RequestBody AvailabilityRequest request) {

        return reservationService.getAvailableTables(request);
    }

    @GetMapping("/customer/{customerId}")
    public List<Reservation> getReservationsByCustomer(
            @PathVariable Integer customerId,
            @AuthenticationPrincipal Jwt jwt) {

        String role = jwt.getClaimAsString("role");

        if ("OWNER".equals(role)) {
            return reservationService.getReservationsByCustomer(customerId);
        }

        return reservationService.getReservationsByCustomerEmail(
                jwt.getSubject());
    }

    @GetMapping("/{id}")
    public Reservation getReservationById(@PathVariable Integer id) {
        return reservationService.getReservationById(id);
    }

    @PostMapping
    public Reservation createReservation(
            @RequestBody ReservationRequest request,
            @AuthenticationPrincipal Jwt jwt) {

        String role = jwt.getClaimAsString("role");

        if ("OWNER".equals(role)) {
            return reservationService.saveReservation(request);
        }

        return reservationService.saveReservationForCustomer(
                request, jwt.getSubject());
    }

    @PutMapping("/{id}/arrive")
    public Reservation markAsArrived(@PathVariable Integer id) {
        return reservationService.markAsArrived(id);
    }

    @PutMapping("/{id}/complete")
    public Reservation markAsCompleted(@PathVariable Integer id) {
        return reservationService.markAsCompleted(id);
    }

    @PutMapping("/{id}/departure")
    public Reservation recordDeparture(@PathVariable Integer id) {
        return reservationService.markAsCompleted(id);
    }

    @PutMapping("/{id}/cleaned")
    public Reservation markAsCleaned(@PathVariable Integer id) {
        return reservationService.markAsCleaned(id);
    }

    @PutMapping("/{id}/cancel")
    public Reservation cancelReservation(
            @PathVariable Integer id,
            @AuthenticationPrincipal Jwt jwt) {

        String role = jwt.getClaimAsString("role");

        if ("OWNER".equals(role)) {
            return reservationService.cancelReservation(id);
        }

        return reservationService.cancelReservationForCustomer(
                id, jwt.getSubject());
    }
}
