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
    public ResponseEntity<?> getAllProducts() {
        logger.info("Solicitud recibida: obtener todos los productos.");

        try {
            List<Product> products = productService.getAllProductsShuffled();
            logger.info("Se recuperaron {} productos desde la base de datos.", products.size());
            return ResponseEntity.ok(products);
        } catch (Exception e) {
            logger.error("Error al obtener los productos: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al obtener los productos: " + e.getMessage());
        }
    }

    // ================================
    // PRODUCTOS DISPONIBLES POR RANGO
    // ================================
    @GetMapping("/available")
    public ResponseEntity<?> getAvailableProducts(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {

        logger.info("Consulta de productos disponibles entre {} y {}.", start, end);

        try {
            List<Product> available = productService.findAvailableProducts(start, end);
            logger.info("Se encontraron {} productos disponibles en el rango especificado.", available.size());
            return ResponseEntity.ok(available);

        } catch (IllegalArgumentException e) {
            logger.warn("Parámetros inválidos al consultar disponibilidad: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error al consultar disponibilidad: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al consultar disponibilidad: " + e.getMessage());
        }
    }

    // ================================
    // OBTENER PRODUCTO POR ID
    // ================================
    @GetMapping("/{id}")
    public ResponseEntity<?> getProductById(@PathVariable Long id) {
        logger.info("Solicitud recibida para obtener producto con ID={}", id);

        try {
            Product product = productService.getProductByIdOrThrow(id);
            logger.info("Producto con ID={} obtenido correctamente.", id);
            return ResponseEntity.ok(product);

        } catch (RuntimeException e) {
            logger.warn("Producto con ID={} no encontrado: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error interno al obtener producto con ID={}: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al obtener producto: " + e.getMessage());
        }
    }

    // ================================
    // CREAR PRODUCTO (multipart)
    // ================================
    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<?> addProduct(
            @RequestParam("name") String name,
            @RequestParam("description") String description,
            @RequestParam("categoryId") Long categoryId,
            @RequestParam("price") Double price,
            @RequestParam("features") List<Long> featuresId,
            @RequestParam("images") MultipartFile[] images) {

        logger.info("Solicitud para crear un nuevo producto: {}", name);

        try {
            Product saved = productService.createProduct(name, description, categoryId, price, featuresId, images);
            logger.info("Producto '{}' creado exitosamente con ID={}", saved.getName(), saved.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);

        } catch (IllegalArgumentException e) {
            logger.warn("Error de validación al crear producto '{}': {}", name, e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());

        } catch (RuntimeException e) {
            logger.warn("Error de negocio al crear producto '{}': {}", name, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error inesperado al crear producto '{}': {}", name, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al crear producto: " + e.getMessage());
        }
    }

    // ================================
    // ELIMINAR PRODUCTO
    // ================================
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        logger.info("Solicitud recibida para eliminar producto con ID={}", id);

        try {
            productService.deleteProduct(id);
            logger.info("Producto con ID={} eliminado correctamente.", id);
            return ResponseEntity.ok("Producto eliminado exitosamente");

        } catch (RuntimeException e) {
            logger.warn("Producto con ID={} no encontrado: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error al eliminar producto con ID={}: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al eliminar producto: " + e.getMessage());
        }
    }

    // ================================
    // LISTAR PRODUCTOS CON PROMEDIO DE RATING
    // ================================
    @GetMapping("/with-ratings")
    public ResponseEntity<?> getProductsWithRatings() {
        logger.info("Solicitud recibida: listar productos con promedio de calificaciones.");

        try {
            List<ProductDTO> products = productService.getAllProductsWithAverageRating();
            logger.info("Se obtuvieron {} productos con su promedio de calificación.", products.size());
            return ResponseEntity.ok(products);

        } catch (Exception e) {
            logger.error("Error al obtener productos con rating: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al obtener productos con rating: " + e.getMessage());
        }
    }
}
