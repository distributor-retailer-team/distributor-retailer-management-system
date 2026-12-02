
package com.distributor.retailer.controller;

import com.distributor.retailer.entity.Product;
import com.distributor.retailer.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Product createProduct(
            @Valid @RequestBody Product product,
            Authentication authentication) {
        return productService.createProduct(product, authentication);
    }

    @GetMapping
    public List<Product> getAllProducts(
            @RequestParam(required = false) String search,
            Authentication authentication) {

        if (search != null && !search.isBlank()) {
            return productService.searchProducts(search, authentication);
        }

        return productService.getAllProducts(authentication);
    }

    @GetMapping("/{id}")
    public Product getProductById(
            @PathVariable Long id,
            Authentication authentication) {
        return productService.getProductById(id, authentication);
    }

    @PutMapping("/{id}")
    public Product updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody Product product,
            Authentication authentication) {
        return productService.updateProduct(id, product, authentication);
    }

    // Assign an existing product to a distributor (Admin only)
    @PutMapping("/{productId}/assign/{distributorId}")
    public Product assignProductToDistributor(
            @PathVariable Long productId,
            @PathVariable Long distributorId,
            Authentication authentication) {

        return productService.assignProductToDistributor(
                productId, distributorId, authentication);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProduct(
            @PathVariable Long id,
            Authentication authentication) {
        productService.deleteProduct(id, authentication);
    }
}
