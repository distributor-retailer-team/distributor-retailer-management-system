
package com.distributor.retailer.service;

import com.distributor.retailer.entity.Distributor;
import com.distributor.retailer.entity.Product;
import com.distributor.retailer.repository.DistributorRepository;
import com.distributor.retailer.repository.ProductRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final DistributorRepository distributorRepository;
    private final CurrentUserService currentUserService;

    public ProductService(
            ProductRepository productRepository,
            DistributorRepository distributorRepository,
            CurrentUserService currentUserService) {
        this.productRepository = productRepository;
        this.distributorRepository = distributorRepository;
        this.currentUserService = currentUserService;
    }

    public Product createProduct(Product product, Authentication authentication) {
        if (productRepository.existsBySku(product.getSku())) {
            throw new IllegalArgumentException(
                    "Product with SKU already exists: " + product.getSku());
        }

        if (currentUserService.isDistributor(authentication)) {
            Long distributorId = currentUserService.getDistributorId(authentication);

            Distributor distributor = distributorRepository.findById(distributorId)
                    .orElseThrow(() -> new IllegalArgumentException("Distributor not found"));

            product.setDistributor(distributor);

        } else if (!currentUserService.isAdmin(authentication)) {
            throw new IllegalArgumentException(
                    "You are not allowed to create products");
        }

        return productRepository.save(product);
    }

    @Transactional(readOnly = true)
    public List<Product> getAllProducts(Authentication authentication) {
        if (currentUserService.isAdmin(authentication)
                || currentUserService.isRetailer(authentication)) {
            return productRepository.findAll();
        }

        if (currentUserService.isDistributor(authentication)) {
            Long distributorId = currentUserService.getDistributorId(authentication);
            return productRepository.findByDistributorId(distributorId);
        }

        throw new IllegalArgumentException("Access denied");
    }

    @Transactional(readOnly = true)
    public List<Product> searchProducts(
            String keyword, Authentication authentication) {

        List<Product> products = getAllProducts(authentication);

        if (keyword == null || keyword.isBlank()) {
            return products;
        }

        String searchTerm = keyword.trim().toLowerCase();

        return products.stream()
                .filter(product -> (product.getName() != null
                        && product.getName().toLowerCase()
                                .contains(searchTerm))
                        || (product.getSku() != null
                                && product.getSku().toLowerCase()
                                        .contains(searchTerm)))
                .toList();
    }

    @Transactional(readOnly = true)
    public Product getProductById(Long id, Authentication authentication) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Product not found with id: " + id));

        if (currentUserService.isDistributor(authentication)) {
            Long distributorId = currentUserService.getDistributorId(authentication);

            if (product.getDistributor() == null
                    || !product.getDistributor().getId().equals(distributorId)) {
                throw new IllegalArgumentException("Access denied");
            }
        }

        return product;
    }

    public Product updateProduct(
            Long id, Product updatedProduct, Authentication authentication) {

        Product existingProduct = getProductById(id, authentication);

        if (!currentUserService.isAdmin(authentication)
                && !currentUserService.isDistributor(authentication)) {
            throw new IllegalArgumentException(
                    "You are not allowed to update products");
        }

        if (productRepository.existsBySkuAndIdNot(
                updatedProduct.getSku(), id)) {
            throw new IllegalArgumentException(
                    "Another product already uses SKU: "
                            + updatedProduct.getSku());
        }

        existingProduct.setName(updatedProduct.getName());
        existingProduct.setSku(updatedProduct.getSku());
        existingProduct.setPrice(updatedProduct.getPrice());
        existingProduct.setStockQuantity(updatedProduct.getStockQuantity());
        existingProduct.setMinimumStockLevel(
                updatedProduct.getMinimumStockLevel());

        return productRepository.save(existingProduct);
    }

    public void deleteProduct(Long id, Authentication authentication) {
        Product product = getProductById(id, authentication);

        if (!currentUserService.isAdmin(authentication)
                && !currentUserService.isDistributor(authentication)) {
            throw new IllegalArgumentException(
                    "You are not allowed to delete products");
        }

        productRepository.delete(product);
    }
}
