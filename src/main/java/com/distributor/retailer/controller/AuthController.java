
package com.distributor.retailer.controller;

import com.distributor.retailer.service.CurrentUserService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final CurrentUserService currentUserService;

    public AuthController(CurrentUserService currentUserService) {
        this.currentUserService = currentUserService;
    }

    @GetMapping("/me")
    public Map<String, Object> getCurrentUser(Authentication authentication) {

        String role;
        Long accountId = null;

        if (currentUserService.isAdmin(authentication)) {
            role = "ADMIN";
        } else if (currentUserService.isDistributor(authentication)) {
            role = "DISTRIBUTOR";
            accountId = currentUserService.getDistributorId(authentication);
        } else if (currentUserService.isRetailer(authentication)) {
            role = "RETAILER";
            accountId = currentUserService.getRetailerId(authentication);
        } else {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Unknown account role");
        }

        return Map.of(
                "username", authentication.getName(),
                "role", role,
                "accountId", accountId == null ? 0L : accountId);
    }
}
