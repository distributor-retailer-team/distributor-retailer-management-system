
package com.distributor.retailer.controller;

import com.distributor.retailer.dto.ConnectionResponse;
import com.distributor.retailer.entity.DistributorRetailer;
import com.distributor.retailer.service.CurrentUserService;
import com.distributor.retailer.service.DistributorRetailerService;

import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/connections")
public class DistributorRetailerController {

        private final DistributorRetailerService connectionService;
        private final CurrentUserService currentUserService;

        public DistributorRetailerController(
                        DistributorRetailerService connectionService,
                        CurrentUserService currentUserService) {
                this.connectionService = connectionService;
                this.currentUserService = currentUserService;
        }

        @PostMapping("/request/{distributorId}")
        @Transactional
        public ConnectionResponse requestConnection(
                        @PathVariable Long distributorId,
                        Authentication authentication) {

                Long retailerId = currentUserService.getRetailerId(authentication);

                DistributorRetailer connection = connectionService.requestConnection(distributorId, retailerId);

                return new ConnectionResponse(connection);
        }

        @GetMapping("/my")
        @Transactional(readOnly = true)
        public List<ConnectionResponse> getMyConnections(
                        Authentication authentication) {

                List<DistributorRetailer> connections;

                if (currentUserService.isRetailer(authentication)) {
                        connections = connectionService.getMyConnectionsAsRetailer(
                                        currentUserService.getRetailerId(authentication));
                } else if (currentUserService.isDistributor(authentication)) {
                        connections = connectionService.getMyRetailers(
                                        currentUserService.getDistributorId(authentication));
                } else {
                        throw new IllegalArgumentException(
                                        "This endpoint is not available for Admin");
                }

                return connections.stream()
                                .map(ConnectionResponse::new)
                                .toList();
        }

        @GetMapping("/incoming")
        @Transactional(readOnly = true)
        public List<ConnectionResponse> getIncomingRequests(
                        Authentication authentication) {

                Long distributorId = currentUserService.getDistributorId(authentication);

                return connectionService.getIncomingRequests(distributorId)
                                .stream()
                                .map(ConnectionResponse::new)
                                .toList();
        }

        @PatchMapping("/{connectionId}/approve")
        @Transactional
        public ConnectionResponse approve(
                        @PathVariable Long connectionId,
                        Authentication authentication) {

                Long distributorId = currentUserService.getDistributorId(authentication);

                DistributorRetailer connection = connectionService.approveRequest(connectionId, distributorId);

                return new ConnectionResponse(connection);
        }

        @PatchMapping("/{connectionId}/reject")
        @Transactional
        public ConnectionResponse reject(
                        @PathVariable Long connectionId,
                        Authentication authentication) {

                Long distributorId = currentUserService.getDistributorId(authentication);

                DistributorRetailer connection = connectionService.rejectRequest(connectionId, distributorId);

                return new ConnectionResponse(connection);
        }

        @DeleteMapping("/{connectionId}")
        @Transactional
        public ConnectionResponse remove(
                        @PathVariable Long connectionId,
                        Authentication authentication) {

                Long distributorId = currentUserService.getDistributorId(authentication);

                DistributorRetailer connection = connectionService.removeRetailer(connectionId, distributorId);

                return new ConnectionResponse(connection);
        }
}
