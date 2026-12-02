package com.distributor.retailer.dto;

import com.distributor.retailer.entity.DistributorRetailer;
import java.time.LocalDateTime;

public class ConnectionResponse {

    private Long id;
    private String status;
    private LocalDateTime requestedAt;
    private LocalDateTime updatedAt;

    private DistributorDetails distributor;
    private RetailerDetails retailer;

    public ConnectionResponse(DistributorRetailer connection) {
        this.id = connection.getId();
        this.status = connection.getStatus().name();
        this.requestedAt = connection.getRequestedAt();
        this.updatedAt = connection.getUpdatedAt();

        if (connection.getDistributor() != null) {
            this.distributor = new DistributorDetails(
                    connection.getDistributor().getId(),
                    connection.getDistributor().getName(),
                    connection.getDistributor().getCompanyName(),
                    connection.getDistributor().getEmail(),
                    connection.getDistributor().getPhone(),
                    connection.getDistributor().getAddress());
        }

        if (connection.getRetailer() != null) {
            this.retailer = new RetailerDetails(
                    connection.getRetailer().getId(),
                    connection.getRetailer().getName(),
                    connection.getRetailer().getOwnerName(),
                    connection.getRetailer().getPhone(),
                    connection.getRetailer().getEmail(),
                    connection.getRetailer().getAddress());
        }
    }

    public Long getId() {
        return id;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getRequestedAt() {
        return requestedAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public DistributorDetails getDistributor() {
        return distributor;
    }

    public RetailerDetails getRetailer() {
        return retailer;
    }

    public static class DistributorDetails {
        private Long id;
        private String name;
        private String companyName;
        private String email;
        private String phone;
        private String address;

        public DistributorDetails(Long id, String name, String companyName,
                String email, String phone, String address) {
            this.id = id;
            this.name = name;
            this.companyName = companyName;
            this.email = email;
            this.phone = phone;
            this.address = address;
        }

        public Long getId() {
            return id;
        }

        public String getName() {
            return name;
        }

        public String getCompanyName() {
            return companyName;
        }

        public String getEmail() {
            return email;
        }

        public String getPhone() {
            return phone;
        }

        public String getAddress() {
            return address;
        }
    }

    public static class RetailerDetails {
        private Long id;
        private String name;
        private String ownerName;
        private String phone;
        private String email;
        private String address;

        public RetailerDetails(Long id, String name, String ownerName,
                String phone, String email, String address) {
            this.id = id;
            this.name = name;
            this.ownerName = ownerName;
            this.phone = phone;
            this.email = email;
            this.address = address;
        }

        public Long getId() {
            return id;
        }

        public String getName() {
            return name;
        }

        public String getOwnerName() {
            return ownerName;
        }

        public String getPhone() {
            return phone;
        }

        public String getEmail() {
            return email;
        }

        public String getAddress() {
            return address;
        }
    }
}