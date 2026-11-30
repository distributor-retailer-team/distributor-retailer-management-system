
package com.distributor.retailer.controller;

import com.distributor.retailer.dto.CreateOrderRequest;
import com.distributor.retailer.dto.OrderResponse;
import com.distributor.retailer.dto.OrderSummaryResponse;
import com.distributor.retailer.entity.Order;
import com.distributor.retailer.service.OrderService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse createOrder(
            @Valid @RequestBody CreateOrderRequest request,
            Authentication authentication) {
        return orderService.createOrder(request, authentication);
    }

    @GetMapping
    public List<OrderResponse> getAllOrders(
            Authentication authentication) {
        return orderService.getAllOrders(authentication);
    }

    @GetMapping("/{id}")
    public OrderResponse getOrderById(
            @PathVariable Long id,
            Authentication authentication) {
        return orderService.getOrderById(id, authentication);
    }

    @GetMapping("/retailer/{retailerId}")
    public List<OrderResponse> getOrdersByRetailer(
            @PathVariable Long retailerId,
            Authentication authentication) {
        return orderService.getOrdersByRetailer(retailerId, authentication);
    }

    @PatchMapping("/{id}/status")
    public OrderResponse updateOrderStatus(
            @PathVariable Long id,
            @RequestParam Order.OrderStatus status,
            Authentication authentication) {
        return orderService.updateOrderStatus(id, status, authentication);
    }

    @GetMapping("/summary")
    public OrderSummaryResponse getOrderSummary(
            Authentication authentication) {
        return orderService.getOrderSummary(authentication);
    }
}
