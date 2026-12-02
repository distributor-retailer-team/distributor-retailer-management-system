
package com.distributor.retailer.service;

import com.distributor.retailer.entity.Distributor;
import com.distributor.retailer.entity.Retailer;
import com.distributor.retailer.entity.UserAccount;

import com.distributor.retailer.repository.DistributorRepository;
import com.distributor.retailer.repository.RetailerRepository;
import com.distributor.retailer.repository.UserAccountRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AccountService {

    private final UserAccountRepository userAccountRepository;
    private final DistributorRepository distributorRepository;
    private final RetailerRepository retailerRepository;
    private final PasswordEncoder passwordEncoder;

    public AccountService(
            UserAccountRepository userAccountRepository,
            DistributorRepository distributorRepository,
            RetailerRepository retailerRepository,
            PasswordEncoder passwordEncoder) {

        this.userAccountRepository = userAccountRepository;
        this.distributorRepository = distributorRepository;
        this.retailerRepository = retailerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserAccount createDistributorAccount(
            Long distributorId,
            String username,
            String password) {

        validateCredentials(username, password);

        Distributor distributor = distributorRepository
                .findById(distributorId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Distributor not found."));

        if (userAccountRepository.existsByUsername(username.trim())) {
            throw new IllegalArgumentException(
                    "Username is already taken.");
        }

        if (userAccountRepository.existsByDistributor_Id(distributorId)) {
            throw new IllegalArgumentException(
                    "This distributor already has a login account.");
        }

        UserAccount account = new UserAccount();

        account.setUsername(username.trim());
        account.setPassword(passwordEncoder.encode(password));
        account.setRole(UserAccount.Role.DISTRIBUTOR);
        account.setDistributor(distributor);

        return userAccountRepository.save(account);
    }

    @Transactional
    public UserAccount createRetailerAccount(
            Long retailerId,
            String username,
            String password) {

        validateCredentials(username, password);

        Retailer retailer = retailerRepository
                .findById(retailerId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Retailer not found."));

        if (userAccountRepository.existsByUsername(username.trim())) {
            throw new IllegalArgumentException(
                    "Username is already taken.");
        }

        if (userAccountRepository.existsByRetailer_Id(retailerId)) {
            throw new IllegalArgumentException(
                    "This retailer already has a login account.");
        }

        UserAccount account = new UserAccount();

        account.setUsername(username.trim());
        account.setPassword(passwordEncoder.encode(password));
        account.setRole(UserAccount.Role.RETAILER);
        account.setRetailer(retailer);

        return userAccountRepository.save(account);
    }

    private void validateCredentials(String username, String password) {

        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException(
                    "Username is required.");
        }

        if (username.trim().length() < 3) {
            throw new IllegalArgumentException(
                    "Username must contain at least 3 characters.");
        }

        if (password == null || password.length() < 8) {
            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters.");
        }
    }
}
