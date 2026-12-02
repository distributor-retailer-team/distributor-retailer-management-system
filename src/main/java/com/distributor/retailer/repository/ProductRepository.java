
package com.distributor.retailer.repository;

import com.distributor.retailer.entity.Product;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findBySku(String sku);

    boolean existsBySku(String sku);

    boolean existsBySkuAndIdNot(String sku, Long id);

    List<Product> findByNameContainingIgnoreCaseOrSkuContainingIgnoreCase(
            String name, String sku);

    List<Product> findByDistributorId(Long distributorId);

    List<Product> findByDistributorIdAndNameContainingIgnoreCaseOrDistributorIdAndSkuContainingIgnoreCase(
            Long distributorId1,
            String name,
            Long distributorId2,
            String sku);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id = :id")
    Optional<Product> findByIdForUpdate(@Param("id") Long id);
}
