
package com.distributor.retailer.service;

import com.distributor.retailer.entity.Distributor;
import com.distributor.retailer.entity.DistributorRetailer;
import com.distributor.retailer.entity.DistributorRetailer.ConnectionStatus;
import com.distributor.retailer.entity.Retailer;
import com.distributor.retailer.repository.DistributorRepository;
import com.distributor.retailer.repository.DistributorRetailerRepository;
import com.distributor.retailer.repository.RetailerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DistributorRetailerService {

    private final DistributorRetailerRepository connectionRepository;
    private final DistributorRepository distributorRepository;
    private final RetailerRepository retailerRepository;
    private final CurrentUserService currentUserService;

    public DistributorRetailerService(
            DistributorRetailerRepository connectionRepository,
            DistributorRepository distributorRepository,
            RetailerRepository retailerRepository,
            CurrentUserService currentUserService) {
        this.connectionRepository = connectionRepository;
        this.distributorRepository = distributorRepository;
        this.retailerRepository = retailerRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public DistributorRetailer requestConnection(
            Long distributorId, Long retailerId) {

        Distributor distributor = distributorRepository.findById(distributorId)
                .orElseThrow(() -> new IllegalArgumentException("Distributor not found"));

        Retailer retailer = retailerRepository.findById(retailerId)
                .orElseThrow(() -> new IllegalArgumentException("Retailer not found"));

        DistributorRetailer connection = connectionRepository
                .findByDistributorIdAndRetailerId(distributorId, retailerId)
                .orElse(null);

        if (connection != null) {
            if (connection.getStatus() == ConnectionStatus.APPROVED) {
                throw new IllegalArgumentException("Retailer is already connected");
            }

            if (connection.getStatus() == ConnectionStatus.PENDING) {
                throw new IllegalArgumentException("Connection request is already pending");
            }

            connection.setStatus(ConnectionStatus.PENDING);
            return connectionRepository.save(connection);
        }

        connection = new DistributorRetailer();
        connection.setDistributor(distributor);
        connection.setRetailer(retailer);
        connection.setStatus(ConnectionStatus.PENDING);

        return connectionRepository.save(connection);
    }

    @Transactional(readOnly = true)
    public List<DistributorRetailer> getMyConnectionsAsRetailer(Long retailerId) {
        return connectionRepository.findByRetailerId(retailerId);
    }

    @Transactional(readOnly = true)
    public List<DistributorRetailer> getMyRetailers(Long distributorId) {
        return connectionRepository.findByDistributorId(distributorId);
    }

    @Transactional(readOnly = true)
    public List<DistributorRetailer> getIncomingRequests(Long distributorId) {
        return connectionRepository.findByDistributorIdAndStatus(
                distributorId, ConnectionStatus.PENDING);
    }

    @Transactional
    public DistributorRetailer approveRequest(Long connectionId, Long distributorId) {
        DistributorRetailer connection = getConnection(connectionId);

        verifyDistributorOwner(connection, distributorId);

        if (connection.getStatus() != ConnectionStatus.PENDING) {
            throw new IllegalArgumentException("Only pending requests can be approved");
        }

        connection.setStatus(ConnectionStatus.APPROVED);
        return connectionRepository.save(connection);
    }

    @Transactional
    public DistributorRetailer rejectRequest(Long connectionId, Long distributorId) {
        DistributorRetailer connection = getConnection(connectionId);

        verifyDistributorOwner(connection, distributorId);

        if (connection.getStatus() != ConnectionStatus.PENDING) {
            throw new IllegalArgumentException("Only pending requests can be rejected");
        }

        connection.setStatus(ConnectionStatus.REJECTED);
        return connectionRepository.save(connection);
    }

    @Transactional
    public DistributorRetailer removeRetailer(Long connectionId, Long distributorId) {
        DistributorRetailer connection = getConnection(connectionId);

        verifyDistributorOwner(connection, distributorId);

        if (connection.getStatus() != ConnectionStatus.APPROVED) {
            throw new IllegalArgumentException("Only connected retailers can be removed");
        }

        connection.setStatus(ConnectionStatus.REMOVED);
        return connectionRepository.save(connection);
    }

    private DistributorRetailer getConnection(Long id) {
        return connectionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Connection not found"));
    }

    private void verifyDistributorOwner(
            DistributorRetailer connection, Long distributorId) {

        if (!connection.getDistributor().getId().equals(distributorId)) {
            throw new IllegalArgumentException("You cannot manage another distributor's connection");
        }
    }
}
