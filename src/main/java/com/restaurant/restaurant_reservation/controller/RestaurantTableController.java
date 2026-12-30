
package com.restaurant.restaurant_reservation.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.restaurant.restaurant_reservation.entity.Reservation;
import com.restaurant.restaurant_reservation.entity.RestaurantTable;
import com.restaurant.restaurant_reservation.service.RestaurantTableService;


@RestController
@CrossOrigin(origins = {"http://localhost:5173", "https://maison-table-two.vercel.app"})
@RequestMapping("/api/tables")
public class RestaurantTableController {

    private final RestaurantTableService tableService;

    public RestaurantTableController(
            RestaurantTableService tableService) {
        this.tableService = tableService;
    }

    @GetMapping
    public List<RestaurantTable> getAllTables() {
        return tableService.getAllTables();
    }

    @GetMapping("/available")
    public List<RestaurantTable> getAvailableTables() {
        return tableService.getAvailableTables();
    }

    @GetMapping("/cleaning")
    public List<RestaurantTable> getTablesNeedingCleaning() {
        return tableService.getTablesNeedingCleaning();
    }

    @GetMapping("/capacity/{capacity}")
    public List<RestaurantTable> getTablesByCapacity(
            @PathVariable Integer capacity) {
        return tableService.getTablesByCapacity(capacity);
    }

    @GetMapping("/cleaning-reservations")
    public List<Reservation> getReservationsForCleaning() {
        return tableService.getReservationsForCleaning();
    }
}
