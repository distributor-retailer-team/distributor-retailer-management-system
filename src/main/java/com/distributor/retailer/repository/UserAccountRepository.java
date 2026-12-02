
package com.distributor.retailer.repository;

import com.distributor.retailer.entity.UserAccount;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserAccountRepository
        extends JpaRepository<UserAccount, Long> {

    Optional<UserAccount> findByUsername(String username);

    boolean existsByUsername(String username);

    boolean existsByDistributor_Id(Long distributorId);

    boolean existsByRetailer_Id(Long retailerId);
}
