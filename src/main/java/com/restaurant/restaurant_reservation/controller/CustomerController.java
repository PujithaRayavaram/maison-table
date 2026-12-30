
package com.restaurant.restaurant_reservation.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.restaurant.restaurant_reservation.dto.AuthResponse;
import com.restaurant.restaurant_reservation.dto.CustomerRequest;
import com.restaurant.restaurant_reservation.dto.CustomerResponse;
import com.restaurant.restaurant_reservation.dto.LoginRequest;
import com.restaurant.restaurant_reservation.entity.Customer;
import com.restaurant.restaurant_reservation.service.CustomerService;

import jakarta.validation.Valid;

@CrossOrigin(origins = {"http://localhost:5173", "https://maison-table-two.vercel.app"})
@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @GetMapping
    public List<CustomerResponse> getAllCustomers() {
        List<Customer> customers = customerService.getAllCustomers();

        return customers.stream()
                .map(customer -> new CustomerResponse(
                        customer.getCustomerId(),
                        customer.getFullName(),
                        customer.getEmail(),
                        customer.getPhone(),
                        customer.getCreatedAt(),
                        customer.getRole()
                ))
                .toList();
    }

    @PostMapping("/register")
    public ResponseEntity<CustomerResponse> registerCustomer(
            @Valid @RequestBody CustomerRequest request) {

        Customer customer = customerService.registerCustomer(request);

        CustomerResponse response = new CustomerResponse(
                customer.getCustomerId(),
                customer.getFullName(),
                customer.getEmail(),
                customer.getPhone(),
                customer.getCreatedAt(),
                customer.getRole()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> loginCustomer(
            @Valid @RequestBody LoginRequest request) {

        AuthResponse response = customerService.loginCustomer(request);

        return ResponseEntity.ok(response);
    }
}
