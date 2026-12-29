
package com.restaurant.restaurant_reservation.service;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.restaurant.restaurant_reservation.dto.AvailabilityRequest;
import com.restaurant.restaurant_reservation.dto.ReservationRequest;
import com.restaurant.restaurant_reservation.entity.Customer;
import com.restaurant.restaurant_reservation.entity.Reservation;
import com.restaurant.restaurant_reservation.entity.ReservationStatus;
import com.restaurant.restaurant_reservation.entity.RestaurantTable;
import com.restaurant.restaurant_reservation.entity.TableStatus;
import com.restaurant.restaurant_reservation.repository.CustomerRepository;
import com.restaurant.restaurant_reservation.repository.ReservationRepository;
import com.restaurant.restaurant_reservation.repository.RestaurantTableRepository;


@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final CustomerRepository customerRepository;
    private final RestaurantTableRepository tableRepository;

    public ReservationService(
            ReservationRepository reservationRepository,
            CustomerRepository customerRepository,
            RestaurantTableRepository tableRepository) {

        this.reservationRepository = reservationRepository;
        this.customerRepository = customerRepository;
        this.tableRepository = tableRepository;
    }

    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }

    public List<Reservation> getReservationsByCustomer(Integer customerId) {
    return reservationRepository
            .findByCustomer_CustomerIdOrderByReservationDateDescStartTimeDesc(
                    customerId);
    }

    public List<Reservation> getReservationsByCustomerEmail(String email) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Customer not found"));

        return reservationRepository
                .findByCustomer_CustomerIdOrderByReservationDateDescStartTimeDesc(
                        customer.getCustomerId());
        }

        @Transactional
        public Reservation cancelReservationForCustomer(
                Integer id, String email) {

        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Reservation not found"));

        if (!reservation.getCustomer().getEmail().equalsIgnoreCase(email)) {
                throw new org.springframework.security.access.AccessDeniedException(
                        "You cannot cancel another customer's reservation");
        }

        return cancelReservation(id);
        }

    public Reservation getReservationById(Integer id) {
        return reservationRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Reservation not found"));

    }


public List<RestaurantTable> getAvailableTables(
        AvailabilityRequest request) {

    if (request == null ||
            request.getReservationDate() == null ||
            request.getStartTime() == null ||
            request.getEndTime() == null ||
            request.getGuestCount() == null) {

        throw new IllegalArgumentException(
                "Date, time and guest count are required");
    }

    LocalDate date = request.getReservationDate();
    LocalTime start = request.getStartTime();
    LocalTime end = request.getEndTime();
    Integer guestCount = request.getGuestCount();

    if (date.isBefore(LocalDate.now())) {
        throw new IllegalArgumentException(
                "Reservation date cannot be in the past");
    }

    if (!end.isAfter(start)) {
        throw new IllegalArgumentException(
                "End time must be after start time");
    }

    if (guestCount <= 0 || guestCount > 20) {
        throw new IllegalArgumentException(
                "Guest count must be between 1 and 20");
        }

    if (date.equals(LocalDate.now()) &&
            !start.isAfter(LocalTime.now())) {
        throw new IllegalArgumentException(
                "Reservation time must be in the future");
    }

    LocalDateTime requestedStart =
            LocalDateTime.of(date, start);

    LocalDateTime requestedEnd =
            LocalDateTime.of(date, end);

    List<Reservation> reservations =
            reservationRepository.findByReservationDate(date);

    return tableRepository.findAll().stream()

            .filter(table ->
                table.getStatus() != TableStatus.UNAVAILABLE &&
                table.getStatus() != TableStatus.CLEANING)

            .filter(table ->
                    table.getCapacity() >= guestCount)

            .filter(table ->
                    reservations.stream()

                    .filter(reservation ->
                            reservation.getRestaurantTable()
                                    .getTableId()
                                    .equals(table.getTableId()))

                    .noneMatch(reservation -> {

                        ReservationStatus status =
                                reservation.getStatus();

                        LocalDateTime blockedStart =
                                LocalDateTime.of(
                                        date,
                                        reservation.getStartTime());



                        LocalDateTime blockedEnd = switch (status) {

                                case BOOKED -> LocalDateTime.of(
                                        date,
                                        reservation.getEndTime()
                                ).plusMinutes(10);

                                case ARRIVED -> LocalDateTime.MAX;

                                case COMPLETED -> {
                                    LocalDateTime departure =
                                            reservation.getActualDepartureTime();

                                    if (departure == null) {
                                        yield LocalDateTime.of(
                                                date,
                                                reservation.getEndTime()
                                        ).plusMinutes(10);
                                    }

                                    yield departure.plusMinutes(10);
                                }

                                case CANCELLED, EXPIRED -> null;
                            };

                            if (blockedEnd == null) {
                                return false;
                            }

                        return requestedStart.isBefore(blockedEnd)
                                && requestedEnd.isAfter(blockedStart);
                    }))

            .toList();
}


@Transactional
public Reservation saveReservation(ReservationRequest request) {

    if (request.getCustomerId() == null ||
            request.getTableId() == null) {
        throw new IllegalArgumentException(
                "Customer ID and Table ID are required");
    }

    Customer customer = customerRepository
            .findById(request.getCustomerId())
            .orElseThrow(() ->
                    new IllegalArgumentException("Customer not found"));

    RestaurantTable table = tableRepository
            .findById(request.getTableId())
            .orElseThrow(() ->
                    new IllegalArgumentException("Table not found"));

    if (table.getStatus() == TableStatus.UNAVAILABLE) {
        throw new IllegalArgumentException(
            "This table is currently unavailable");
    }

    if (request.getGuestCount() == null ||
                request.getGuestCount() <= 0 ||
                request.getGuestCount() > 20) {
        throw new IllegalArgumentException(
                "Guest count must be between 1 and 20");
    }

    if (request.getGuestCount() > table.getCapacity()) {
        throw new IllegalArgumentException(
                "Invalid guest count for this table");
    }

    LocalDate date = request.getReservationDate();
    LocalTime start = request.getStartTime();
    LocalTime end = request.getEndTime();

    if (date == null || start == null || end == null) {
        throw new IllegalArgumentException(
                "Reservation date and time are required");
    }

    if (date.isBefore(LocalDate.now())) {
        throw new IllegalArgumentException(
                "Reservation date cannot be in the past");
    }

    if (!end.isAfter(start)) {
        throw new IllegalArgumentException(
                "End time must be after start time");
    }

    if (date.equals(LocalDate.now()) &&
            !start.isAfter(LocalTime.now())) {
        throw new IllegalArgumentException(
                "Reservation time must be in the future");
    }

    AvailabilityRequest availabilityRequest = new AvailabilityRequest();

    availabilityRequest.setReservationDate(date);
    availabilityRequest.setStartTime(start);
    availabilityRequest.setEndTime(end);
    availabilityRequest.setGuestCount(request.getGuestCount());

    boolean tableAvailable = getAvailableTables(availabilityRequest)
        .stream()
        .anyMatch(t -> t.getTableId().equals(table.getTableId()));

    if (!tableAvailable) {
        throw new IllegalArgumentException(
            "This table is unavailable for the selected time");
    }


    Reservation reservation = new Reservation();

    reservation.setCustomer(customer);
    reservation.setRestaurantTable(table);
    reservation.setReservationDate(date);
    reservation.setStartTime(start);
    reservation.setEndTime(end);
    reservation.setGuestCount(request.getGuestCount());
    reservation.setStatus(ReservationStatus.BOOKED);
    reservation.setCreatedAt(LocalDateTime.now());

    return reservationRepository.save(reservation);
}

@Transactional
public Reservation saveReservationForCustomer(
        ReservationRequest request, String email) {

    Customer loggedInCustomer = customerRepository.findByEmail(email)
            .orElseThrow(() ->
                    new RuntimeException("Customer not found"));

    request.setCustomerId(loggedInCustomer.getCustomerId());

    return saveReservation(request);
}

@Transactional
public Reservation cancelReservation(Integer id) {

    Reservation reservation = reservationRepository.findById(id)
            .orElseThrow(() ->
                    new RuntimeException("Reservation not found"));

    if (reservation.getStatus() == ReservationStatus.CANCELLED) {
        throw new IllegalArgumentException(
                "Reservation is already cancelled");
    }

    if (reservation.getStatus() == ReservationStatus.EXPIRED ||
            reservation.getStatus() == ReservationStatus.COMPLETED) {
        throw new IllegalArgumentException(
                "This reservation cannot be cancelled");
    }

    LocalDateTime reservationStart = LocalDateTime.of(
        reservation.getReservationDate(),
        reservation.getStartTime());

    if (!LocalDateTime.now().isBefore(reservationStart)) {
        throw new IllegalArgumentException(
            "Reservation cannot be cancelled after its start time");
    }
    reservation.setStatus(ReservationStatus.CANCELLED);

    return reservationRepository.save(reservation);
}


@Transactional
public Reservation markAsArrived(Integer id) {

    Reservation reservation = reservationRepository.findById(id)
            .orElseThrow(() ->
                    new RuntimeException("Reservation not found"));

    if (reservation.getStatus() != ReservationStatus.BOOKED) {
        throw new IllegalArgumentException(
                "Only booked reservations can be marked as arrived");
    }

    LocalDateTime reservationStart = LocalDateTime.of(
            reservation.getReservationDate(),
            reservation.getStartTime());

    LocalDateTime expiryTime = reservationStart.plusMinutes(15);

    if (!LocalDateTime.now().isBefore(expiryTime)) {
        throw new IllegalArgumentException(
                "Reservation has expired. Customer arrived too late");
    }

    RestaurantTable table = reservation.getRestaurantTable();

    if (table.getStatus() == TableStatus.OCCUPIED ||
            table.getStatus() == TableStatus.CLEANING ||
            table.getStatus() == TableStatus.UNAVAILABLE) {
        throw new IllegalArgumentException(
                "This table is currently not available for arrival");
    }

    reservation.setStatus(ReservationStatus.ARRIVED);
    table.setStatus(TableStatus.OCCUPIED);

    tableRepository.save(table);

    return reservationRepository.save(reservation);
}


@Transactional
public Reservation markAsCompleted(Integer id) {

    Reservation reservation = reservationRepository.findById(id)
            .orElseThrow(() ->
                    new RuntimeException("Reservation not found"));

    if (reservation.getStatus() != ReservationStatus.ARRIVED) {
        throw new IllegalArgumentException(
                "Only arrived reservations can be completed");
    }

    LocalDateTime departureTime = LocalDateTime.now();

    BigDecimal fee = calculateOverstayFee(
            reservation, departureTime);

    reservation.setActualDepartureTime(departureTime);
    reservation.setOverstayFee(fee);
    reservation.setStatus(ReservationStatus.COMPLETED);

    RestaurantTable table = reservation.getRestaurantTable();
    table.setStatus(TableStatus.CLEANING);

    tableRepository.save(table);

    return reservationRepository.save(reservation);
}
BigDecimal calculateOverstayFee(
        Reservation reservation,
        LocalDateTime departureTime) {

    LocalDateTime scheduledEnd = LocalDateTime.of(
            reservation.getReservationDate(),
            reservation.getEndTime());

    LocalDateTime graceEnd = scheduledEnd.plusMinutes(10);

    if (!departureTime.isAfter(graceEnd)) {
        return BigDecimal.ZERO;
    }

    Duration overstay = Duration.between(
            graceEnd, departureTime);

    long seconds = overstay.getSeconds();
    long intervals = (seconds + 899) / 900;

    return BigDecimal.valueOf(intervals)
            .multiply(BigDecimal.valueOf(50));
}

@Transactional
public Reservation markAsCleaned(Integer id) {

    Reservation reservation = reservationRepository.findById(id)
            .orElseThrow(() ->
                    new RuntimeException("Reservation not found"));

    if (reservation.getStatus() != ReservationStatus.COMPLETED) {
        throw new IllegalArgumentException(
                "Only completed reservations can be cleaned");
    }

    RestaurantTable table = reservation.getRestaurantTable();

    if (table.getStatus() != TableStatus.CLEANING) {
        throw new IllegalArgumentException(
                "This table is not in cleaning status");
    }

    if (reservation.getActualDepartureTime() == null) {
        throw new IllegalArgumentException(
                    "Actual departure time is not recorded");
    }

    LocalDateTime cleaningCompleteTime =
         reservation.getActualDepartureTime().plusMinutes(10);

    if (LocalDateTime.now().isBefore(cleaningCompleteTime)) {
        throw new IllegalArgumentException(
            "Cleaning buffer is not completed yet. Please wait.");
    }


    List<Reservation> activeReservations =
        reservationRepository
        .findByRestaurantTable_TableIdAndStatusIn(
                table.getTableId(),
                List.of(
                        ReservationStatus.BOOKED,
                        ReservationStatus.ARRIVED
                )
        );

    LocalDateTime now = LocalDateTime.now();

    boolean hasActiveReservation = activeReservations.stream()
                .anyMatch(activeReservation -> {

                if (activeReservation.getStatus() == ReservationStatus.ARRIVED) {
                        return true;
                }

                LocalDateTime bookingStart =
                        activeReservation.getReservationDate()
                                .atTime(activeReservation.getStartTime());

                LocalDateTime bookingEnd =
                        activeReservation.getReservationDate()
                                .atTime(activeReservation.getEndTime());

                return !now.isBefore(bookingStart)
                        && now.isBefore(bookingEnd);
                });

    if (hasActiveReservation) {
        throw new IllegalArgumentException(
                "Another active reservation exists for this table");
    }
    table.setStatus(TableStatus.AVAILABLE);

    tableRepository.save(table);

    return reservation;
}

@Transactional
public void expireReservations() {

    LocalDateTime now = LocalDateTime.now();

    List<Reservation> bookedReservations =
            reservationRepository.findByStatus(ReservationStatus.BOOKED);

    for (Reservation reservation : bookedReservations) {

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