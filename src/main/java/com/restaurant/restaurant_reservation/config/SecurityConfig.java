
package com.restaurant.restaurant_reservation.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter authoritiesConverter =
                new JwtGrantedAuthoritiesConverter();

        authoritiesConverter.setAuthoritiesClaimName("role");
        authoritiesConverter.setAuthorityPrefix("ROLE_");

        JwtAuthenticationConverter converter =
                new JwtAuthenticationConverter();

        converter.setJwtGrantedAuthoritiesConverter(authoritiesConverter);

        return converter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .cors(Customizer.withDefaults())
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .authorizeHttpRequests(auth -> auth

                // Public registration and login
                .requestMatchers(HttpMethod.POST,
                    "/api/customers/register",
                    "/api/customers/login"
                ).permitAll()

                // Customer APIs
                .requestMatchers(HttpMethod.POST,
                    "/api/reservations/available-tables"
                ).hasAnyRole("CUSTOMER", "OWNER")

                .requestMatchers(HttpMethod.POST,
                    "/api/reservations"
                ).hasAnyRole("CUSTOMER", "OWNER")

                .requestMatchers(HttpMethod.GET,
                    "/api/reservations/customer/**"
                ).hasAnyRole("CUSTOMER", "OWNER")

                .requestMatchers(HttpMethod.PUT,
                    "/api/reservations/*/cancel"
                ).hasAnyRole("CUSTOMER", "OWNER")

                // Table availability
                .requestMatchers(HttpMethod.GET,
                    "/api/tables/available",
                    "/api/tables/capacity/**"
                ).hasAnyRole("CUSTOMER", "OWNER")

                // Cleaner APIs
                .requestMatchers(HttpMethod.GET,
                    "/api/tables/cleaning",
                    "/api/tables/cleaning-reservations"
                ).hasAnyRole("CLEANER", "OWNER")

                .requestMatchers(HttpMethod.PUT,
                    "/api/reservations/*/cleaned"
                ).hasAnyRole("CLEANER", "OWNER")

                // Owner-only APIs
                .requestMatchers(HttpMethod.GET,
                    "/api/customers",
                    "/api/tables",
                    "/api/reservations",
                    "/api/reservations/*"
                ).hasRole("OWNER")

                .requestMatchers(HttpMethod.PUT,
                    "/api/reservations/*/arrive",
                    "/api/reservations/*/complete",
                    "/api/reservations/*/departure"
                ).hasRole("OWNER")

                // Block all other API requests
                .anyRequest().denyAll()
            )
            .oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt
                    .jwtAuthenticationConverter(jwtAuthenticationConverter())
                )
            );

        return http.build();
    }
}
