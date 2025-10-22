package com.laura.easyflights.controller;

import java.time.LocalDate;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.laura.easyflights.dto.ProductDTO;
import com.laura.easyflights.model.Product;
import com.laura.easyflights.service.ProductService;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class ProductController {

    private static final Logger logger = LoggerFactory.getLogger(ProductController.class);
    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    // ================================
    // LISTAR TODOS LOS PRODUCTOS
    // ================================
    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts() {
        logger.info("Solicitud recibida: obtener todos los productos.");

        List<Product> products = productService.getAllProductsShuffled();

        if (products.isEmpty()) {
            logger.warn("No existen productos registrados actualmente.");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        }

        logger.info("Se recuperaron {} productos desde la base de datos.", products.size());
        return ResponseEntity.ok(products);
    }

    // ================================
    // PRODUCTOS DISPONIBLES POR RANGO
    // ================================
    @GetMapping("/available")
    public ResponseEntity<List<Product>> getAvailableProducts(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {

        logger.info("Consulta de productos disponibles entre {} y {}.", start, end);

        if (start == null || end == null) {
            throw new IllegalArgumentException("Debe proporcionar las fechas de inicio y fin.");
        }

        List<Product> available = productService.findAvailableProducts(start, end);

        if (available.isEmpty()) {
            logger.warn("No se encontraron productos disponibles en el rango especificado.");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        }

        logger.info("Se encontraron {} productos disponibles en el rango especificado.", available.size());
        return ResponseEntity.ok(available);
    }

    // ================================
    // OBTENER PRODUCTO POR ID
    // ================================
    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        logger.info("Solicitud recibida para obtener producto con ID={}", id);

        Product product = productService.getProductByIdOrThrow(id);
        logger.info("Producto con ID={} obtenido correctamente.", id);
        return ResponseEntity.ok(product);
    }

    // ================================
    // ACTUALIZAR PRODUCTO
    // ================================
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product product) {
        logger.info("Solicitud recibida: actualizar producto ID={}", id);
        return productService.updateProduct(id, product);
    }

    // ================================
    // CREAR PRODUCTO (multipart)
    // ================================
    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<Product> addProduct(
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("categoryId") Long categoryId,
            @RequestParam("price") Double price,
            @RequestParam("features") List<Long> featuresId,
            @RequestParam("images") MultipartFile[] images) {

        logger.info("Solicitud para crear un nuevo producto: {}", name);

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("El nombre del producto no puede estar vacío.");
        }
        if (categoryId == null) {
            throw new IllegalArgumentException("Debe especificar la categoría del producto.");
        }
        if (price == null || price <= 0) {
            throw new IllegalArgumentException("El precio del producto debe ser mayor que cero.");
        }

        Product saved = productService.createProduct(name, description, categoryId, price, featuresId, images);
        logger.info("Producto '{}' creado exitosamente con ID={}", saved.getName(), saved.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // ================================
    // ELIMINAR PRODUCTO
    // ================================
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteProduct(@PathVariable Long id) {
        logger.info("Eliminando producto con ID={}", id);

        productService.deleteProduct(id);
        logger.info("Producto con ID={} eliminado correctamente.", id);

        return ResponseEntity.ok("Producto eliminado exitosamente");
    }

    // ================================
    // LISTAR PRODUCTOS CON PROMEDIO DE RATING
    // ================================
    @GetMapping("/with-ratings")
    public ResponseEntity<List<ProductDTO>> getProductsWithRatings() {
        logger.info("Solicitud recibida: listar productos con promedio de calificaciones.");

        List<ProductDTO> products = productService.getAllProductsWithAverageRating();

        if (products.isEmpty()) {
            logger.warn("No existen productos con calificaciones registradas.");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        }

        logger.info("Se obtuvieron {} productos con su promedio de calificación.", products.size());
        return ResponseEntity.ok(products);
    }
}
