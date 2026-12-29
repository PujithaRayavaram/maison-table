package com.restaurant.restaurant_reservation.dto;

import java.time.LocalDateTime;

import com.restaurant.restaurant_reservation.entity.Role;

public class AuthResponse {

    private Integer customerId;
    private String fullName;
    private String email;
    private String phone;
    private LocalDateTime createdAt;
    private Role role;
    private String token;

    public AuthResponse(Integer customerId, String fullName,
                        String email, String phone,
                        LocalDateTime createdAt, Role role,
                        String token) {
        this.customerId = customerId;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.createdAt = createdAt;
        this.role = role;
        this.token = token;
    }

    public Integer getCustomerId() {
        return customerId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public Role getRole() {
        return role;
    }

    public String getToken() {
        return token;
    }
}