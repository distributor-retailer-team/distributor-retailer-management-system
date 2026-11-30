
package com.distributor.retailer.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {

    @Value("${APP_DISTRIBUTOR_ID:0}")
    private Long distributorId;

    @Value("${APP_RETAILER_ID:0}")
    private Long retailerId;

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
        if (!isDistributor(authentication) || distributorId == null || distributorId <= 0) {
            throw new IllegalStateException(
                "Distributor account ID is not configured correctly"
            );
        }
        return distributorId;
    }

    public Long getRetailerId(Authentication authentication) {
        if (!isRetailer(authentication) || retailerId == null || retailerId <= 0) {
            throw new IllegalStateException(
                "Retailer account ID is not configured correctly"
            );
        }
        return retailerId;
    }

    private boolean hasRole(Authentication authentication, String role) {
        return authentication != null
            && authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals(role));
    }
}
