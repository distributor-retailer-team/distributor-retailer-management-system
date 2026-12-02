
package com.distributor.retailer.service;

import com.distributor.retailer.entity.UserAccount;
import com.distributor.retailer.repository.UserAccountRepository;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {

    private final UserAccountRepository userAccountRepository;

    public CurrentUserService(
            UserAccountRepository userAccountRepository) {
        this.userAccountRepository = userAccountRepository;
    }

    public boolean isAdmin(Authentication authentication) {
        return hasRole(authentication, "ROLE_ADMIN");
    }

    public boolean isDistributor(Authentication authentication) {
        return hasRole(authentication, "ROLE_DISTRIBUTOR");
    }

    public boolean isRetailer(Authentication authentication) {
        return hasRole(authentication, "ROLE_RETAILER");
    }

    public Long getDistributorId(Authentication authentication) {

        if (!isDistributor(authentication)) {
            throw new IllegalStateException(
                    "Only distributor accounts can access this resource.");
        }

        UserAccount account = getAccount(authentication);

        if (account.getRole() != UserAccount.Role.DISTRIBUTOR
                || account.getDistributor() == null) {
            throw new IllegalStateException(
                    "Distributor account is not linked correctly.");
        }

        return account.getDistributor().getId();
    }

    public Long getRetailerId(Authentication authentication) {

        if (!isRetailer(authentication)) {
            throw new IllegalStateException(
                    "Only retailer accounts can access this resource.");
        }

        UserAccount account = getAccount(authentication);

        if (account.getRole() != UserAccount.Role.RETAILER
                || account.getRetailer() == null) {
            throw new IllegalStateException(
                    "Retailer account is not linked correctly.");
        }

        return account.getRetailer().getId();
    }

    private UserAccount getAccount(Authentication authentication) {

        if (authentication == null
                || authentication.getName() == null) {
            throw new IllegalStateException(
                    "User is not authenticated.");
        }

        return userAccountRepository
                .findByUsername(authentication.getName())
                .orElseThrow(() -> new IllegalStateException(
                        "Logged-in account was not found."));
    }

    private boolean hasRole(Authentication authentication, String role) {
        return authentication != null
                && authentication.getAuthorities().stream()
                        .anyMatch(authority -> authority.getAuthority().equals(role));
    }
}
