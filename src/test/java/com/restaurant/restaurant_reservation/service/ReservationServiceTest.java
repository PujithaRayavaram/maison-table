
package com.restaurant.restaurant_reservation.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.restaurant.restaurant_reservation.dto.ReservationRequest;
import com.restaurant.restaurant_reservation.entity.Customer;
import com.restaurant.restaurant_reservation.entity.Reservation;
import com.restaurant.restaurant_reservation.entity.ReservationStatus;
import com.restaurant.restaurant_reservation.entity.RestaurantTable;
import com.restaurant.restaurant_reservation.entity.TableStatus;
import com.restaurant.restaurant_reservation.repository.CustomerRepository;
import com.restaurant.restaurant_reservation.repository.ReservationRepository;
import com.restaurant.restaurant_reservation.repository.RestaurantTableRepository;

class ReservationServiceTest {

    private ReservationService reservationService;

private ReservationRepository reservationRepository;
private CustomerRepository customerRepository;
private RestaurantTableRepository tableRepository;

    @BeforeEach
    void setUp() {

        reservationRepository = mock(ReservationRepository.class);
        customerRepository = mock(CustomerRepository.class);
        tableRepository = mock(RestaurantTableRepository.class);

        reservationService = new ReservationService(
            reservationRepository,
            customerRepository,
            tableRepository
        );
    }

    private Reservation createReservation() {
        Reservation reservation = new Reservation();

        reservation.setReservationDate(LocalDate.of(2026, 12, 20));
        reservation.setEndTime(LocalTime.of(16, 45));

        return reservation;
    }

    @Test
    void noOverstayShouldHaveZeroFee() {
        Reservation reservation = createReservation();

        LocalDateTime departure =
                LocalDateTime.of(2026, 12, 20, 16, 50);

        assertEquals(
                new BigDecimal("0"),
                reservationService.calculateOverstayFee(
                        reservation, departure)
        );
    }

    @Test
    void tenMinuteGracePeriodShouldHaveZeroFee() {
        Reservation reservation = createReservation();

        LocalDateTime departure =
                LocalDateTime.of(2026, 12, 20, 16, 55);

        assertEquals(
                new BigDecimal("0"),
                reservationService.calculateOverstayFee(
                        reservation, departure)
        );
    }

    @Test
    void elevenMinuteOverstayShouldChargeFifty() {
        Reservation reservation = createReservation();

        LocalDateTime departure =
                LocalDateTime.of(2026, 12, 20, 16, 56);

        assertEquals(
                new BigDecimal("50"),
                reservationService.calculateOverstayFee(
                        reservation, departure)
        );
    }

    @Test
    void twentySixMinuteOverstayShouldChargeHundred() {
        Reservation reservation = createReservation();

        LocalDateTime departure =
                LocalDateTime.of(2026, 12, 20, 17, 11);

        assertEquals(
                new BigDecimal("100"),
                reservationService.calculateOverstayFee(
                        reservation, departure)
        );
    }

    @Test
    void fortySixMinuteOverstayShouldChargeOneHundredFifty() {
        Reservation reservation = createReservation();

        LocalDateTime departure =
                LocalDateTime.of(2026, 12, 20, 17, 31);

        assertEquals(
                new BigDecimal("150"),
                reservationService.calculateOverstayFee(
                        reservation, departure)
        );
    }

    @Test
    void exactlyFifteenMinutesOverstayShouldChargeFifty() {
        Reservation reservation = createReservation();

        LocalDateTime departure =
             LocalDateTime.of(2026, 12, 20, 17, 10);

        assertEquals(
            new BigDecimal("50"),
            reservationService.calculateOverstayFee(
                    reservation, departure)
        );
    }

    @Test
    void fifteenMinutesAndOneSecondOverstayShouldChargeHundred() {
        Reservation reservation = createReservation();

        LocalDateTime departure =
             LocalDateTime.of(2026, 12, 20, 17, 10, 1);

        assertEquals(
            new BigDecimal("100"),
            reservationService.calculateOverstayFee(
                    reservation, departure)
        );
    }

    @Test
    void validReservationShouldBeSavedSuccessfully() {

        Customer customer = new Customer();
        customer.setCustomerId(1);

        RestaurantTable table = new RestaurantTable();
        table.setTableId(1);
        table.setCapacity(4);
        table.setStatus(TableStatus.AVAILABLE);

        ReservationRequest request = new ReservationRequest();
        request.setCustomerId(1);
        request.setTableId(1);
        request.setReservationDate(LocalDate.now().plusDays(1));
        request.setStartTime(LocalTime.of(10, 0));
        request.setEndTime(LocalTime.of(11, 0));
        request.setGuestCount(2);

        when(customerRepository.findById(1))
            .thenReturn(Optional.of(customer));

        when(tableRepository.findById(1))
            .thenReturn(Optional.of(table));

        when(tableRepository.findAll())
            .thenReturn(List.of(table));

        when(reservationRepository.existsOverlappingReservation(
            anyInt(), any(LocalDate.class),
            any(LocalTime.class), any(LocalTime.class), anyList()))
            .thenReturn(false);

        when(reservationRepository.findByStatus(
            ReservationStatus.COMPLETED))
            .thenReturn(List.of());

        when(reservationRepository.save(any(Reservation.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        Reservation result = reservationService.saveReservation(request);

        assertEquals(ReservationStatus.BOOKED, result.getStatus());
        assertEquals(2, result.getGuestCount());
        assertEquals(1, result.getRestaurantTable().getTableId());

        verify(reservationRepository).save(any(Reservation.class));
    }

    @Test
    void guestCountExceedingTableCapacityShouldThrowException() {

        Customer customer = new Customer();
        customer.setCustomerId(1);

        RestaurantTable table = new RestaurantTable();
        table.setTableId(1);
        table.setCapacity(4);
        table.setStatus(TableStatus.AVAILABLE);

        ReservationRequest request = new ReservationRequest();
        request.setCustomerId(1);
        request.setTableId(1);
        request.setReservationDate(LocalDate.now().plusDays(1));
        request.setStartTime(LocalTime.of(10, 0));
        request.setEndTime(LocalTime.of(11, 0));
        request.setGuestCount(5);

        when(customerRepository.findById(1))
            .thenReturn(Optional.of(customer));

        when(tableRepository.findById(1))
            .thenReturn(Optional.of(table));

        assertThrows(IllegalArgumentException.class,
            () -> reservationService.saveReservation(request));

        verify(reservationRepository, never()).save(any(Reservation.class));
    }


    @Test
    void unavailableTableShouldThrowException() {

        Customer customer = new Customer();
        customer.setCustomerId(1);

        RestaurantTable table = new RestaurantTable();
        table.setTableId(1);
        table.setCapacity(4);
        table.setStatus(TableStatus.UNAVAILABLE);

        ReservationRequest request = new ReservationRequest();
        request.setCustomerId(1);
        request.setTableId(1);
        request.setReservationDate(LocalDate.now().plusDays(1));
        request.setStartTime(LocalTime.of(10, 0));
        request.setEndTime(LocalTime.of(11, 0));
        request.setGuestCount(2);

        when(customerRepository.findById(1))
            .thenReturn(Optional.of(customer));

        when(tableRepository.findById(1))
            .thenReturn(Optional.of(table));

        assertThrows(IllegalArgumentException.class,
            () -> reservationService.saveReservation(request));

    }

    @Test
    void overlappingReservationShouldThrowException() {

        Customer customer = new Customer();
        customer.setCustomerId(1);

        RestaurantTable table = new RestaurantTable();
        table.setTableId(1);
        table.setCapacity(4);
        table.setStatus(TableStatus.AVAILABLE);

        ReservationRequest request = new ReservationRequest();
        request.setCustomerId(1);
        request.setTableId(1);
        request.setReservationDate(LocalDate.now().plusDays(1));
        request.setStartTime(LocalTime.of(10, 30));
        request.setEndTime(LocalTime.of(11, 30));
        request.setGuestCount(2);

        when(customerRepository.findById(1))
            .thenReturn(Optional.of(customer));

        when(tableRepository.findById(1))
            .thenReturn(Optional.of(table));

        when(reservationRepository.existsOverlappingReservation(
            anyInt(), any(LocalDate.class),
            any(LocalTime.class), any(LocalTime.class), anyList()))
            .thenReturn(true);

        assertThrows(IllegalArgumentException.class,
            () -> reservationService.saveReservation(request));
    }

    @Test
    void invalidCustomerIdShouldThrowException() {

        ReservationRequest request = new ReservationRequest();
        request.setCustomerId(999);
        request.setTableId(1);
        request.setReservationDate(LocalDate.now().plusDays(1));
        request.setStartTime(LocalTime.of(10, 0));
        request.setEndTime(LocalTime.of(11, 0));
        request.setGuestCount(2);

        when(customerRepository.findById(999))
            .thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class,
            () -> reservationService.saveReservation(request));
    }

    @Test
    void invalidTableIdShouldThrowException() {

        Customer customer = new Customer();
        customer.setCustomerId(1);

        ReservationRequest request = new ReservationRequest();
        request.setCustomerId(1);
        request.setTableId(999);
        request.setReservationDate(LocalDate.now().plusDays(1));
        request.setStartTime(LocalTime.of(10, 0));
        request.setEndTime(LocalTime.of(11, 0));
        request.setGuestCount(2);

        when(customerRepository.findById(1))
            .thenReturn(Optional.of(customer));

        when(tableRepository.findById(999))
            .thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class,
            () -> reservationService.saveReservation(request));
    }

    @Test
    void endTimeEarlierThanStartTimeShouldThrowException() {

        Customer customer = new Customer();
        customer.setCustomerId(1);

        RestaurantTable table = new RestaurantTable();
        table.setTableId(1);
        table.setCapacity(4);
        table.setStatus(TableStatus.AVAILABLE);

        ReservationRequest request = new ReservationRequest();
        request.setCustomerId(1);
        request.setTableId(1);
        request.setReservationDate(LocalDate.now().plusDays(1));
        request.setStartTime(LocalTime.of(11, 0));
        request.setEndTime(LocalTime.of(10, 0));
        request.setGuestCount(2);

        when(customerRepository.findById(1))
            .thenReturn(Optional.of(customer));

        when(tableRepository.findById(1))
            .thenReturn(Optional.of(table));

        assertThrows(IllegalArgumentException.class,
            () -> reservationService.saveReservation(request));
    }

    @Test
    void cleaningBeforeTenMinuteBufferShouldThrowException() {

        RestaurantTable table = new RestaurantTable();
        table.setTableId(1);
        table.setStatus(TableStatus.CLEANING);

        Reservation reservation = new Reservation();
        reservation.setReservationId(1);
        reservation.setStatus(ReservationStatus.COMPLETED);
        reservation.setRestaurantTable(table);

        reservation.setActualDepartureTime(LocalDateTime.now());

        when(reservationRepository.findById(1))
                .thenReturn(Optional.of(reservation));

        assertThrows(
                IllegalArgumentException.class,
                () -> reservationService.markAsCleaned(1)
        );

        verify(tableRepository, never()).save(any(RestaurantTable.class));
    }

    @Test
    void cleaningAfterTenMinuteBufferShouldMakeTableAvailable() {

        RestaurantTable table = new RestaurantTable();
        table.setTableId(1);
        table.setStatus(TableStatus.CLEANING);

        Reservation reservation = new Reservation();
        reservation.setReservationId(1);
        reservation.setStatus(ReservationStatus.COMPLETED);
        reservation.setRestaurantTable(table);

        reservation.setActualDepartureTime(
                LocalDateTime.now().minusMinutes(11)
        );

        when(reservationRepository.findById(1))
                .thenReturn(Optional.of(reservation));

        when(reservationRepository
                .findByRestaurantTable_TableIdAndStatusIn(
                        anyInt(), anyList()))
                .thenReturn(List.of());

        Reservation result = reservationService.markAsCleaned(1);

        assertEquals(ReservationStatus.COMPLETED, result.getStatus());
        assertEquals(TableStatus.AVAILABLE, table.getStatus());

        verify(tableRepository).save(table);
    }

    @Test
    void activeReservationShouldPreventTableFromBecomingAvailable() {

        RestaurantTable table = new RestaurantTable();
        table.setTableId(1);
        table.setStatus(TableStatus.CLEANING);

        Reservation completedReservation = new Reservation();
        completedReservation.setReservationId(1);
        completedReservation.setStatus(ReservationStatus.COMPLETED);
        completedReservation.setRestaurantTable(table);
        completedReservation.setActualDepartureTime(
                LocalDateTime.now().minusMinutes(11)
        );

        Reservation activeReservation = new Reservation();
        activeReservation.setReservationId(2);
        activeReservation.setStatus(ReservationStatus.ARRIVED);

        when(reservationRepository.findById(1))
                .thenReturn(Optional.of(completedReservation));

        when(reservationRepository
                .findByRestaurantTable_TableIdAndStatusIn(
                        anyInt(), anyList()))
                .thenReturn(List.of(activeReservation));

        assertThrows(
                IllegalArgumentException.class,
                () -> reservationService.markAsCleaned(1)
        );

        assertEquals(TableStatus.CLEANING, table.getStatus());

        verify(tableRepository, never()).save(any(RestaurantTable.class));
    }
}