package com.laura.easyflights.controller;

import java.io.IOException;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.laura.easyflights.model.Category;
import com.laura.easyflights.service.CategoryService;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "http://localhost:3000")
public class CategoryController {

    private static final Logger logger = LoggerFactory.getLogger(CategoryController.class);

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    // ================================
    // OBTENER TODAS LAS CATEGORÍAS
    // ================================
    @GetMapping
    public ResponseEntity<?> getAllCategories() {
        logger.info("Solicitud recibida: obtener todas las categorías.");

        try {
            List<Category> categories = categoryService.getAllCategories();

            if (categories.isEmpty()) {
                logger.warn("No existen categorías registradas en el sistema.");
                return ResponseEntity.status(HttpStatus.NO_CONTENT)
                        .body("No existen categorías registradas");
            }

            logger.info("{} categorías encontradas y enviadas correctamente.", categories.size());
            return ResponseEntity.ok(categories);

        } catch (Exception e) {
            logger.error("Error al obtener las categorías: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al obtener las categorías: " + e.getMessage());
        }
    }

    // ================================
    // CREAR NUEVA CATEGORÍA CON IMAGEN
    // ================================
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createCategory(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("image") MultipartFile imageFile) {

        logger.info("🆕 Solicitud recibida para crear una categoría. Título: '{}'", title);

        try {
            Category saved = categoryService.createCategoryWithImage(title, description, imageFile);
            logger.info("Categoría '{}' creada exitosamente con ID={}", saved.getTitle(), saved.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);

        } catch (IllegalArgumentException e) {
            logger.warn("Error de validación al crear categoría '{}': {}", title, e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());

        } catch (RuntimeException e) {
            logger.warn("Conflicto al crear la categoría '{}': {}", title, e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());

        } catch (IOException e) {
            logger.error("Error al guardar imagen de la categoría '{}': {}", title, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al guardar la imagen: " + e.getMessage());

        } catch (Exception e) {
            logger.error("Error inesperado al crear la categoría '{}': {}", title, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al crear la categoría: " + e.getMessage());
        }
    }

    // ================================
    // OBTENER CATEGORÍA POR ID
    // ================================
    @GetMapping("/{id}")
    public ResponseEntity<?> getCategoryById(@PathVariable Long id) {
        logger.info("🔎 Buscando categoría con ID={}", id);

        return categoryService.findCategoryById(id)
                .<ResponseEntity<?>>map(category -> {
                    logger.info("Categoría encontrada: {}", category.getTitle());
                    return ResponseEntity.ok(category);
                })
                .orElseGet(() -> {
                    logger.warn("No se encontró categoría con ID={}", id);
                    return ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body("Categoría no encontrada");
                });
    }

    // ================================
    // ELIMINAR CATEGORÍA POR ID
    // ================================
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id) {
        logger.info("Solicitud recibida para eliminar categoría con ID={}", id);

        try {
            categoryService.deleteCategory(id);
            logger.info("Categoría con ID={} eliminada correctamente.", id);
            return ResponseEntity.ok("Categoría eliminada exitosamente");

        } catch (IllegalStateException e) {
            logger.warn("No se puede eliminar la categoría con ID={} (asociada a productos): {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());

        } catch (RuntimeException e) {
            logger.warn("Categoría con ID={} no encontrada: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error interno al eliminar categoría con ID={}: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al eliminar la categoría: " + e.getMessage());
        }
    }

    // ================================
    // ELIMINAR TODAS LAS CATEGORÍAS
    // ================================
    @DeleteMapping
    public ResponseEntity<?> deleteAllCategories() {
        logger.info("Solicitud recibida: eliminar TODAS las categorías.");

        try {
            categoryService.deleteAllCategories();
            logger.info("Todas las categorías fueron eliminadas correctamente.");
            return ResponseEntity.ok("Todas las categorías fueron eliminadas correctamente");

        } catch (Exception e) {
            logger.error("Error al eliminar todas las categorías: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al eliminar todas las categorías: " + e.getMessage());
        }
    }
}
