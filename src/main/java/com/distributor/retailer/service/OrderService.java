
package com.distributor.retailer.service;

import com.distributor.retailer.dto.CreateOrderRequest;
import com.distributor.retailer.dto.OrderResponse;
import com.distributor.retailer.dto.OrderSummaryResponse;
import com.distributor.retailer.entity.DistributorRetailer.ConnectionStatus;
import com.distributor.retailer.entity.Order;
import com.distributor.retailer.entity.OrderItem;
import com.distributor.retailer.entity.Product;
import com.distributor.retailer.entity.Retailer;
import com.distributor.retailer.repository.DistributorRetailerRepository;
import com.distributor.retailer.repository.OrderItemRepository;
import com.distributor.retailer.repository.OrderRepository;
import com.distributor.retailer.repository.ProductRepository;
import com.distributor.retailer.repository.RetailerRepository;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class OrderService {

        private final OrderRepository orderRepository;
        private final OrderItemRepository orderItemRepository;
        private final ProductRepository productRepository;
        private final RetailerRepository retailerRepository;
        private final DistributorRetailerRepository connectionRepository;
        private final CurrentUserService currentUserService;

        public OrderService(
                        OrderRepository orderRepository,
                        OrderItemRepository orderItemRepository,
                        ProductRepository productRepository,
                        RetailerRepository retailerRepository,
                        DistributorRetailerRepository connectionRepository,
                        CurrentUserService currentUserService) {
                this.orderRepository = orderRepository;
                this.orderItemRepository = orderItemRepository;
                this.productRepository = productRepository;
                this.retailerRepository = retailerRepository;
                this.connectionRepository = connectionRepository;
                this.currentUserService = currentUserService;
        }

        private OrderResponse toResponse(Order order) {
                List<OrderItem> orderItems = orderItemRepository.findByOrderId(order.getId());

                List<OrderResponse.OrderItemResponse> itemResponses = orderItems.stream()
                                .map(item -> new OrderResponse.OrderItemResponse(
                                                item.getProduct().getId(),
                                                item.getProduct().getName(),
                                                item.getProduct().getSku(),
                                                item.getQuantity(),
                                                item.getUnitPrice(),
                                                item.getSubtotal()))
                                .toList();

                return new OrderResponse(
                                order.getId(),
                                order.getRetailer().getId(),
                                order.getRetailer().getName(),
                                order.getStatus(),
                                order.getTotalAmount(),
                                order.getOrderDate(),
                                itemResponses);
        }

        private boolean isAdmin(Authentication authentication) {
                return currentUserService.isAdmin(authentication);
        }

        private boolean isDistributor(Authentication authentication) {
                return currentUserService.isDistributor(authentication);
        }

        private boolean isRetailer(Authentication authentication) {
                return currentUserService.isRetailer(authentication);
        }

        private boolean belongsToDistributor(Order order, Long distributorId) {
                List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());

                return !items.isEmpty() && items.stream().allMatch(item -> item.getProduct().getDistributor() != null
                                && item.getProduct().getDistributor().getId()
                                                .equals(distributorId));
        }

        private void verifyOrderAccess(
                        Order order, Authentication authentication) {

                if (isAdmin(authentication)) {
                        return;
                }

                if (isRetailer(authentication)) {
                        Long retailerId = currentUserService.getRetailerId(authentication);

                        if (!order.getRetailer().getId().equals(retailerId)) {
                                throw new IllegalArgumentException("Access denied");
                        }
                        return;
                }

                if (isDistributor(authentication)) {
                        Long distributorId = currentUserService.getDistributorId(authentication);

                        if (!belongsToDistributor(order, distributorId)) {
                                throw new IllegalArgumentException("Access denied");
                        }
                        return;
                }

                throw new IllegalArgumentException("Access denied");
        }

        @Transactional
        public OrderResponse createOrder(
                        CreateOrderRequest request,
                        Authentication authentication) {

                Long retailerId;

                if (isAdmin(authentication)) {
                        retailerId = request.getRetailerId();
                } else if (isRetailer(authentication)) {
                        retailerId = currentUserService.getRetailerId(authentication);
                } else {
                        throw new IllegalArgumentException(
                                        "Only Admin or Retailer can place orders");
                }

                Retailer retailer = retailerRepository.findById(retailerId)
                                .orElseThrow(() -> new IllegalArgumentException("Retailer not found"));

                if (request.getItems() == null || request.getItems().isEmpty()) {
                        throw new IllegalArgumentException(
                                        "Order must contain at least one item");
                }

                Map<Long, Integer> quantities = new HashMap<>();

                for (CreateOrderRequest.OrderItemRequest itemRequest : request.getItems()) {

                        if (itemRequest.getProductId() == null
                                        || itemRequest.getQuantity() == null
                                        || itemRequest.getQuantity() <= 0) {
                                throw new IllegalArgumentException(
                                                "Product and a positive quantity are required");
                        }

                        quantities.merge(
                                        itemRequest.getProductId(),
                                        itemRequest.getQuantity(),
                                        Math::addExact);
                }

                BigDecimal total = BigDecimal.ZERO;
                List<OrderItem> items = new ArrayList<>();
                Long orderDistributorId = null;

                for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {

                        Product product = productRepository.findById(entry.getKey())
                                        .orElseThrow(() -> new IllegalArgumentException(
                                                        "Product not found: " + entry.getKey()));

                        int quantity = entry.getValue();

                        if (product.getStockQuantity() < quantity) {
                                throw new IllegalArgumentException(
                                                "Insufficient stock for product: "
                                                                + product.getName());
                        }

                        if (isRetailer(authentication)) {

                                if (product.getDistributor() == null) {
                                        throw new IllegalArgumentException(
                                                        "This product is not linked to a distributor");
                                }

                                Long distributorId = product.getDistributor().getId();

                                if (orderDistributorId == null) {
                                        orderDistributorId = distributorId;
                                } else if (!orderDistributorId.equals(distributorId)) {
                                        throw new IllegalArgumentException(
                                                        "Please place separate orders for different distributors");
                                }

                                boolean approved = connectionRepository
                                                .existsByDistributorIdAndRetailerIdAndStatus(
                                                                distributorId,
                                                                retailerId,
                                                                ConnectionStatus.APPROVED);

                                if (!approved) {
                                        throw new IllegalArgumentException(
                                                        "Distributor connection must be approved before ordering");
                                }
                        }

                        BigDecimal unitPrice = product.getPrice();
                        BigDecimal subtotal = unitPrice.multiply(
                                        BigDecimal.valueOf(quantity));

                        OrderItem orderItem = new OrderItem();
                        orderItem.setProduct(product);
                        orderItem.setQuantity(quantity);
                        orderItem.setUnitPrice(unitPrice);
                        orderItem.setSubtotal(subtotal);

                        items.add(orderItem);
                        total = total.add(subtotal);
                }

                Order order = new Order();
                order.setRetailer(retailer);
                order.setStatus(Order.OrderStatus.PENDING);
                order.setTotalAmount(total);

                Order savedOrder = orderRepository.save(order);

                for (OrderItem item : items) {
                        item.setOrder(savedOrder);
                }

                orderItemRepository.saveAll(items);

                return toResponse(savedOrder);
        }

        @Transactional(readOnly = true)
        public List<OrderResponse> getAllOrders(
                        Authentication authentication) {

                if (isAdmin(authentication)) {
                        return orderRepository.findAll()
                                        .stream()
                                        .map(this::toResponse)
                                        .toList();
                }

                if (isRetailer(authentication)) {
                        Long retailerId = currentUserService.getRetailerId(authentication);

                        return orderRepository
                                        .findByRetailerIdOrderByOrderDateDesc(retailerId)
                                        .stream()
                                        .map(this::toResponse)
                                        .toList();
                }

                if (isDistributor(authentication)) {
                        Long distributorId = currentUserService.getDistributorId(authentication);

                        return orderRepository.findAll()
                                        .stream()
                                        .filter(order -> belongsToDistributor(order, distributorId))
                                        .map(this::toResponse)
                                        .toList();
                }

                throw new IllegalArgumentException("Access denied");
        }

        @Transactional(readOnly = true)
        public OrderResponse getOrderById(
                        Long id, Authentication authentication) {

                Order order = orderRepository.findById(id)
                                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + id));

                verifyOrderAccess(order, authentication);
                return toResponse(order);
        }

        @Transactional(readOnly = true)
        public List<OrderResponse> getOrdersByRetailer(
                        Long retailerId,
                        Authentication authentication) {

                if (isRetailer(authentication)) {
                        Long ownRetailerId = currentUserService.getRetailerId(authentication);

                        if (!ownRetailerId.equals(retailerId)) {
                                throw new IllegalArgumentException("Access denied");
                        }
                } else if (!isAdmin(authentication)) {
                        throw new IllegalArgumentException("Access denied");
                }

                if (!retailerRepository.existsById(retailerId)) {
                        throw new IllegalArgumentException("Retailer not found");
                }

                return orderRepository
                                .findByRetailerIdOrderByOrderDateDesc(retailerId)
                                .stream()
                                .map(this::toResponse)
                                .toList();
        }

        @Transactional
        public OrderResponse updateOrderStatus(
                        Long id,
                        Order.OrderStatus newStatus,
                        Authentication authentication) {

                Order order = orderRepository.findByIdForUpdate(id)
                                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + id));

                verifyOrderAccess(order, authentication);

                Order.OrderStatus currentStatus = order.getStatus();

                if (newStatus == null) {
                        throw new IllegalArgumentException("Order status is required");
                }

                if (isRetailer(authentication)) {
                        if (currentStatus != Order.OrderStatus.PENDING
                                        || newStatus != Order.OrderStatus.CANCELLED) {
                                throw new IllegalArgumentException(
                                                "Retailers can only cancel pending orders");
                        }
                }

                if (currentStatus == Order.OrderStatus.CANCELLED
                                || currentStatus == Order.OrderStatus.DELIVERED) {
                        throw new IllegalArgumentException(
                                        "Cannot change a delivered or cancelled order");
                }

                if (currentStatus == newStatus) {
                        return toResponse(order);
                }

                boolean validTransition = switch (currentStatus) {
                        case PENDING ->
                                newStatus == Order.OrderStatus.CONFIRMED
                                                || newStatus == Order.OrderStatus.CANCELLED;
                        case CONFIRMED ->
                                newStatus == Order.OrderStatus.PROCESSING
                                                || newStatus == Order.OrderStatus.SHIPPED
                                                || newStatus == Order.OrderStatus.CANCELLED;
                        case PROCESSING ->
                                newStatus == Order.OrderStatus.SHIPPED
                                                || newStatus == Order.OrderStatus.CANCELLED;
                        case SHIPPED ->
                                newStatus == Order.OrderStatus.DELIVERED;
                        default -> false;
                };

                if (!validTransition) {
                        throw new IllegalArgumentException(
                                        "Invalid status transition from "
                                                        + currentStatus + " to " + newStatus);
                }

                List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());

                List<OrderItem> sortedItems = items.stream()
                                .sorted((a, b) -> Long.compare(
                                                a.getProduct().getId(),
                                                b.getProduct().getId()))
                                .toList();

                if (currentStatus == Order.OrderStatus.PENDING
                                && newStatus == Order.OrderStatus.CONFIRMED) {

                        Map<Long, Product> lockedProducts = new HashMap<>();

                        for (OrderItem item : sortedItems) {
                                Long productId = item.getProduct().getId();

                                Product product = productRepository
                                                .findByIdForUpdate(productId)
                                                .orElseThrow(() -> new IllegalArgumentException(
                                                                "Product not found: " + productId));

                                if (product.getStockQuantity() < item.getQuantity()) {
                                        throw new IllegalArgumentException(
                                                        "Insufficient stock for product: "
                                                                        + product.getName());
                                }

                                lockedProducts.put(productId, product);
                        }

                        for (OrderItem item : sortedItems) {
                                Product product = lockedProducts.get(item.getProduct().getId());

                                product.setStockQuantity(
                                                product.getStockQuantity() - item.getQuantity());

                                productRepository.save(product);
                        }
                }

                if (newStatus == Order.OrderStatus.CANCELLED
                                && (currentStatus == Order.OrderStatus.CONFIRMED
                                                || currentStatus == Order.OrderStatus.PROCESSING)) {

                        for (OrderItem item : sortedItems) {
                                Long productId = item.getProduct().getId();

                                Product product = productRepository
                                                .findByIdForUpdate(productId)
                                                .orElseThrow(() -> new IllegalArgumentException(
                                                                "Product not found: " + productId));

                                product.setStockQuantity(
                                                Math.addExact(
                                                                product.getStockQuantity(),
                                                                item.getQuantity()));

                                productRepository.save(product);
                        }
                }

                order.setStatus(newStatus);
                return toResponse(orderRepository.save(order));
        }

        @Transactional(readOnly = true)
        public OrderSummaryResponse getOrderSummary(
                        Authentication authentication) {

                List<OrderResponse> visibleOrders = getAllOrders(authentication);

                long pending = 0;
                long confirmed = 0;
                long processing = 0;
                long shipped = 0;
                long delivered = 0;
                long cancelled = 0;

                BigDecimal totalSales = BigDecimal.ZERO;

                for (OrderResponse order : visibleOrders) {

                        switch (order.getStatus()) {
                                case PENDING -> pending++;
                                case CONFIRMED -> confirmed++;
                                case PROCESSING -> processing++;
                                case SHIPPED -> shipped++;
                                case DELIVERED -> delivered++;
                                case CANCELLED -> cancelled++;
                        }

                        if (order.getStatus() != Order.OrderStatus.CANCELLED) {
                                totalSales = totalSales.add(order.getTotalAmount());
                        }
                }

                return new OrderSummaryResponse(
                                visibleOrders.size(),
                                pending,
                                confirmed,
                                processing,
                                shipped,
                                delivered,
                                cancelled,
                                totalSales);
        }
}
