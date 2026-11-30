
package com.distributor.retailer.controller;

import com.distributor.retailer.entity.DistributorRetailer;
import com.distributor.retailer.service.CurrentUserService;
import com.distributor.retailer.service.DistributorRetailerService;
import org.springframework.security.core.Authentication;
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
    public DistributorRetailer requestConnection(
            @PathVariable Long distributorId,
            Authentication authentication) {

        Long retailerId = currentUserService.getRetailerId(authentication);

        return connectionService.requestConnection(distributorId, retailerId);
    }

    @GetMapping("/my")
    public List<DistributorRetailer> getMyConnections(
            Authentication authentication) {

        if (currentUserService.isRetailer(authentication)) {
            return connectionService.getMyConnectionsAsRetailer(
                    currentUserService.getRetailerId(authentication));
        }

        if (currentUserService.isDistributor(authentication)) {
            return connectionService.getMyRetailers(
                    currentUserService.getDistributorId(authentication));
        }

        throw new IllegalArgumentException("This endpoint is not available for Admin");
    }

    @GetMapping("/incoming")
    public List<DistributorRetailer> getIncomingRequests(
            Authentication authentication) {

        Long distributorId = currentUserService.getDistributorId(authentication);

        return connectionService.getIncomingRequests(distributorId);
    }

    @PatchMapping("/{connectionId}/approve")
    public DistributorRetailer approve(
            @PathVariable Long connectionId,
            Authentication authentication) {

        Long distributorId = currentUserService.getDistributorId(authentication);

        return connectionService.approveRequest(connectionId, distributorId);
    }

    @PatchMapping("/{connectionId}/reject")
    public DistributorRetailer reject(
            @PathVariable Long connectionId,
            Authentication authentication) {

        Long distributorId = currentUserService.getDistributorId(authentication);

        return connectionService.rejectRequest(connectionId, distributorId);
    }

    @DeleteMapping("/{connectionId}")
    public DistributorRetailer remove(
            @PathVariable Long connectionId,
            Authentication authentication) {

        Long distributorId = currentUserService.getDistributorId(authentication);

        return connectionService.removeRetailer(connectionId, distributorId);
    }
}
