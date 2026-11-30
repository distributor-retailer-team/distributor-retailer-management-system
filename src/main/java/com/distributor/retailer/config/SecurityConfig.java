
package com.distributor.retailer.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

        @Value("${APP_API_USERNAME}")
        private String apiUsername;

        @Value("${APP_API_PASSWORD}")
        private String apiPassword;

        @Value("${APP_DISTRIBUTOR_USERNAME}")
        private String distributorUsername;

        @Value("${APP_DISTRIBUTOR_PASSWORD}")
        private String distributorPassword;

        @Value("${APP_RETAILER_USERNAME}")
        private String retailerUsername;

        @Value("${APP_RETAILER_PASSWORD}")
        private String retailerPassword;

        @Bean
        public PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder();
        }

        @Bean
        public UserDetailsService userDetailsService(
                        PasswordEncoder passwordEncoder) {

                return new InMemoryUserDetailsManager(
                                User.withUsername(apiUsername)
                                                .password(passwordEncoder.encode(apiPassword))
                                                .roles("ADMIN")
                                                .build(),

                                User.withUsername(distributorUsername)
                                                .password(passwordEncoder.encode(distributorPassword))
                                                .roles("DISTRIBUTOR")
                                                .build(),

                                User.withUsername(retailerUsername)
                                                .password(passwordEncoder.encode(retailerPassword))
                                                .roles("RETAILER")
                                                .build());
        }

        @Bean
        public CorsConfigurationSource corsConfigurationSource() {

                CorsConfiguration configuration = new CorsConfiguration();

                configuration.setAllowedOrigins(List.of(
                                "http://localhost:5173",
                                "http://localhost:5174",
                                "http://127.0.0.1:5173",
                                "http://127.0.0.1:5174"));

                configuration.setAllowedMethods(List.of(
                                "GET", "POST", "PUT", "PATCH",
                                "DELETE", "OPTIONS"));

                configuration.setAllowedHeaders(List.of("*"));

                configuration.setAllowCredentials(true);

                configuration.setMaxAge(3600L);

                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

                source.registerCorsConfiguration("/**", configuration);

                return source;
        }

        @Bean
        public SecurityFilterChain securityFilterChain(
                        HttpSecurity http) throws Exception {

                http
                                .cors(Customizer.withDefaults())

                                .csrf(csrf -> csrf.disable())

                                .httpBasic(Customizer.withDefaults())

                                .authorizeHttpRequests(auth -> auth

                                                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                                                .requestMatchers("/api/health").permitAll()

                                                .requestMatchers("/api/auth/me")
                                                .authenticated()

                                                .requestMatchers(HttpMethod.GET, "/api/products/**")
                                                .hasAnyRole("ADMIN", "DISTRIBUTOR", "RETAILER")

                                                .requestMatchers("/api/products/**")
                                                .hasAnyRole("ADMIN", "DISTRIBUTOR")

                                                .requestMatchers(HttpMethod.GET, "/api/distributors/**")
                                                .hasAnyRole("ADMIN", "DISTRIBUTOR", "RETAILER")

                                                .requestMatchers("/api/distributors/**")
                                                .hasRole("ADMIN")

                                                .requestMatchers("/api/retailers/**")
                                                .hasRole("ADMIN")

                                                .requestMatchers("/api/connections/request/**")
                                                .hasRole("RETAILER")

                                                .requestMatchers("/api/connections/incoming")
                                                .hasRole("DISTRIBUTOR")

                                                .requestMatchers("/api/connections/**")
                                                .hasAnyRole("DISTRIBUTOR", "RETAILER")

                                                .requestMatchers("/api/orders/**")
                                                .hasAnyRole("ADMIN", "DISTRIBUTOR", "RETAILER")

                                                .anyRequest().authenticated());

                return http.build();
        }
}
