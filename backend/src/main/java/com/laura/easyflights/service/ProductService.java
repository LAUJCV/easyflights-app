package com.laura.easyflights.service;

import java.io.File;
import java.io.IOException;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.laura.easyflights.dto.ProductDTO;
import com.laura.easyflights.model.*;
import com.laura.easyflights.repository.*;

@Service
public class ProductService {

    private static final Logger logger = LoggerFactory.getLogger(ProductService.class);
    private static final String UPLOAD_DIR = System.getProperty("user.dir") + "/uploads";

    private final ProductRepository productRepository;
    private final ReservationRepository reservationRepository;
    private final ReservationDateRepository reservationDateRepository;
    private final CategoryRepository categoryRepository;
    private final FeatureRepository featureRepository;

    public ProductService(ProductRepository productRepository,
            ReservationRepository reservationRepository,
            ReservationDateRepository reservationDateRepository,
            CategoryRepository categoryRepository,
            FeatureRepository featureRepository) {
        this.productRepository = productRepository;
        this.reservationRepository = reservationRepository;
        this.reservationDateRepository = reservationDateRepository;
        this.categoryRepository = categoryRepository;
        this.featureRepository = featureRepository;
    }

    // ====================================
    // LISTAR TODOS LOS PRODUCTOS (aleatorio)
    // ====================================
    public List<Product> getAllProductsShuffled() {
        logger.info("Obteniendo lista aleatoria de productos...");
        List<Product> products = productRepository.findAll();
        Collections.shuffle(products);
        logger.info("Se encontraron {} productos", products.size());
        return products;
    }

    // ====================================
    // BUSCAR PRODUCTO POR ID
    // ====================================
    public Product getProductByIdOrThrow(Long id) {
        logger.info("Buscando producto con ID={}", id);
        return productRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Producto con ID={} no encontrado", id);
                    return new RuntimeException("Producto no encontrado");
                });
    }

    public Product createProduct(String name, String description, Long categoryId,
            Double price, List<Long> featuresId, MultipartFile[] images) {

        logger.info("Creando nuevo producto '{}'", name);

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("El nombre del producto es obligatorio");
        }
        if (price == null || price <= 0) {
            throw new IllegalArgumentException("El precio debe ser mayor a cero");
        }

        if (productRepository.existsByName(name)) {
            throw new IllegalArgumentException("El producto '" + name + "' ya existe");
        }

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Categoría no encontrada"));

        List<Feature> features = featureRepository.findAllById(featuresId);
        if (features.isEmpty()) {
            throw new IllegalArgumentException("Debe seleccionar al menos una característica");
        }

        Product product = new Product();
        product.setName(name);
        product.setDescription(description);
        product.setPrice(price);
        product.setCategory(category);
        product.setFeatures(features);

        logger.info("Guardando imágenes del producto '{}'...", name);
        List<ProductImage> imageList = saveProductImages(product, images);
        product.setImages(imageList);

        Product saved = productRepository.save(product);
        logger.info("Producto '{}' creado exitosamente con ID={}", saved.getName(), saved.getId());
        return saved;
    }

    // ================================
    // ACTUALIZAR PRODUCTO
    // ================================
    public ResponseEntity<Product> updateProduct(Long id, Product updatedProduct) {
        Product existing = productRepository.findById(id).orElse(null);

        if (existing == null) {
            logger.warn("Producto con ID={} no encontrado.", id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        if (updatedProduct.getName() != null && !updatedProduct.getName().isBlank()) {
            existing.setName(updatedProduct.getName());
        }

        if (updatedProduct.getDescription() != null && !updatedProduct.getDescription().isBlank()) {
            existing.setDescription(updatedProduct.getDescription());
        }

        if (updatedProduct.getPrice() != null && updatedProduct.getPrice() > 0) {
            existing.setPrice(updatedProduct.getPrice());
        }

        Product saved = productRepository.save(existing);
        logger.info("Producto ID={} actualizado correctamente.", saved.getId());
        return ResponseEntity.ok(saved);
    }

    // ====================================
    // GUARDAR IMÁGENES EN DISCO Y CREAR ENTIDADES
    // ====================================
    private List<ProductImage> saveProductImages(Product product, MultipartFile[] images) {
        List<ProductImage> imageList = new ArrayList<>();
        File uploadDir = new File(UPLOAD_DIR);

        if (!uploadDir.exists()) {
            boolean created = uploadDir.mkdirs();
            logger.info("Directorio de imágenes creado: {}", created);
        }

        for (MultipartFile file : images) {
            if (file.isEmpty())
                continue;

            String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
            File destination = new File(uploadDir, fileName);

            try {
                file.transferTo(destination);
                logger.info("Imagen guardada correctamente: {}", fileName);
            } catch (IOException e) {
                logger.error("Error al guardar la imagen '{}': {}", fileName, e.getMessage());
                throw new RuntimeException("Error al guardar imagen: " + fileName);
            }

            ProductImage img = new ProductImage();
            img.setUrl("/uploads" + fileName);
            img.setProduct(product);
            imageList.add(img);
        }

        return imageList;
    }

    // ====================================
    // ELIMINAR PRODUCTO
    // ====================================
    public void deleteProduct(Long id) {
        logger.info("Intentando eliminar producto con ID={}", id);

        if (!productRepository.existsById(id)) {
            logger.warn("No se encontró producto con ID={} para eliminar", id);
            throw new RuntimeException("El producto con ID " + id + " no existe");
        }

        productRepository.deleteById(id);
        logger.info("Producto con ID={} eliminado correctamente", id);
    }

    // ====================================
    // PRODUCTOS CON RATING PROMEDIO
    // ====================================
    public List<ProductDTO> getAllProductsWithAverageRating() {
        logger.info("Obteniendo productos con su promedio de calificación...");
        List<Product> products = productRepository.findAll();

        return products.stream().map(product -> {
            List<Review> reviews = product.getReviews();
            double average = reviews.isEmpty()
                    ? 0.0
                    : reviews.stream().mapToInt(Review::getRating).average().orElse(0.0);

            return new ProductDTO(
                    product.getId(),
                    product.getName(),
                    product.getDescription(),
                    product.getPrice(),
                    product.getImages(),
                    average);
        }).collect(Collectors.toList());
    }

    // ====================================
    // PRODUCTOS DISPONIBLES POR RANGO DE FECHAS
    // ====================================
    public List<Product> findAvailableProducts(LocalDate start, LocalDate end) {
        logger.info("Buscando productos disponibles entre {} y {}", start, end);

        if (start == null || end == null || end.isBefore(start)) {
            logger.warn("Rango de fechas inválido: start={}, end={}", start, end);
            throw new IllegalArgumentException("Rango de fechas inválido");
        }

        List<Product> availableProducts = new ArrayList<>();

        for (Product product : productRepository.findAll()) {
            boolean overlap = !reservationRepository
                    .findByProductIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                            product.getId(), end, start)
                    .isEmpty();

            boolean blocked = reservationDateRepository
                    .existsByProductIdAndDateBetween(product.getId(), start, end);

            if (!overlap && !blocked) {
                availableProducts.add(product);
            }
        }

        logger.info("Se encontraron {} productos disponibles", availableProducts.size());
        return availableProducts;
    }
}
