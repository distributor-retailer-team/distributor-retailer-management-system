
package com.distributor.retailer.service;

import com.distributor.retailer.entity.UserAccount;
import com.distributor.retailer.repository.UserAccountRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class DatabaseUserDetailsService implements UserDetailsService {

    private final UserAccountRepository userAccountRepository;
    private final String adminUsername;
    private final String encodedAdminPassword;

    public DatabaseUserDetailsService(
            UserAccountRepository userAccountRepository,
            PasswordEncoder passwordEncoder,
            @Value("${APP_API_USERNAME}") String adminUsername,
            @Value("${APP_API_PASSWORD}") String adminPassword) {

        this.userAccountRepository = userAccountRepository;
        this.adminUsername = adminUsername;
        this.encodedAdminPassword = passwordEncoder.encode(adminPassword);

        System.out.println("ADMIN CONFIG USERNAME: " + adminUsername);
        System.out.println("BCrypt SELF TEST: "
                + passwordEncoder.matches(adminPassword, encodedAdminPassword));
    }

    @Override
    public UserDetails loadUserByUsername(String username)
            throws UsernameNotFoundException {

        System.out.println("LOGIN DEBUG - Received username: [" + username + "]");

        if (adminUsername.equals(username)) {
            System.out.println("LOGIN DEBUG - ADMIN MATCH");

            // Return a NEW UserDetails object for every authentication.
            return User.withUsername(adminUsername)
                    .password(encodedAdminPassword)
                    .roles("ADMIN")
                    .build();
        }

        System.out.println("LOGIN DEBUG - Searching database account");

        UserAccount account = userAccountRepository
                .findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException(
                        "Account not found: " + username));

        return User.withUsername(account.getUsername())
                .password(account.getPassword())
                .roles(account.getRole().name())
                .build();
    }
}
