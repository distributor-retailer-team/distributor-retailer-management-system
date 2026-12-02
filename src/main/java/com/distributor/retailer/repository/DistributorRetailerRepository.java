
package com.distributor.retailer.repository;

import com.distributor.retailer.entity.DistributorRetailer;
import com.distributor.retailer.entity.DistributorRetailer.ConnectionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DistributorRetailerRepository
        extends JpaRepository<DistributorRetailer, Long> {

    Optional<DistributorRetailer> findByDistributorIdAndRetailerId(
            Long distributorId, Long retailerId);

    List<DistributorRetailer> findByDistributorIdAndStatus(
            Long distributorId, ConnectionStatus status);

    List<DistributorRetailer> findByRetailerIdAndStatus(
            Long retailerId, ConnectionStatus status);

    boolean existsByDistributorIdAndRetailerIdAndStatus(
            Long distributorId,
            Long retailerId,
            ConnectionStatus status);

    List<DistributorRetailer> findByDistributorId(Long distributorId);

    List<DistributorRetailer> findByRetailerId(Long retailerId);
}
