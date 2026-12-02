
package com.distributor.retailer.controller;

import com.distributor.retailer.entity.UserAccount;
import com.distributor.retailer.service.AccountService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @PostMapping("/distributors/{distributorId}")
    public ResponseEntity<Map<String, Object>> createDistributorAccount(
            @PathVariable Long distributorId,
            @RequestBody AccountRequest request) {

        UserAccount account = accountService.createDistributorAccount(
                distributorId,
                request.getUsername(),
                request.getPassword());

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Distributor account created successfully.",
                        "accountId", account.getId(),
                        "username", account.getUsername(),
                        "role", account.getRole().name()));
    }

    @PostMapping("/retailers/{retailerId}")
    public ResponseEntity<Map<String, Object>> createRetailerAccount(
            @PathVariable Long retailerId,
            @RequestBody AccountRequest request) {

        UserAccount account = accountService.createRetailerAccount(
                retailerId,
                request.getUsername(),
                request.getPassword());

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Retailer account created successfully.",
                        "accountId", account.getId(),
                        "username", account.getUsername(),
                        "role", account.getRole().name()));
    }

    public static class AccountRequest {

        private String username;
        private String password;

        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }
}
