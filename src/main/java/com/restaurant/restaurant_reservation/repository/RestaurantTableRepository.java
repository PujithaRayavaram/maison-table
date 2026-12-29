
package com.restaurant.restaurant_reservation.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.restaurant.restaurant_reservation.entity.RestaurantTable;
import com.restaurant.restaurant_reservation.entity.TableStatus;

public interface RestaurantTableRepository
        extends JpaRepository<RestaurantTable, Integer> {

    List<RestaurantTable> findByStatus(TableStatus status);

    List<RestaurantTable> findByCapacityGreaterThanEqual(Integer capacity);
}
