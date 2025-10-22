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
    public ResponseEntity<List<Category>> getAllCategories() {
        logger.info("Solicitud recibida: obtener todas las categorías.");

        List<Category> categories = categoryService.getAllCategories();

        if (categories.isEmpty()) {
            logger.warn("No existen categorías registradas en el sistema.");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        }

        logger.info("{} categorías encontradas y enviadas correctamente.", categories.size());
        return ResponseEntity.ok(categories);
    }

    // ================================
    // CREAR NUEVA CATEGORÍA CON IMAGEN
    // ================================
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Category> createCategory(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("image") MultipartFile imageFile) throws IOException {

        logger.info("🆕 Creando nueva categoría con título '{}'", title);

        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("El título de la categoría no puede estar vacío.");
        }

        Category saved = categoryService.createCategoryWithImage(title, description, imageFile);
        logger.info("Categoría '{}' creada exitosamente con ID={}", saved.getTitle(), saved.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // ================================
    // OBTENER CATEGORÍA POR ID
    // ================================
    @GetMapping("/{id}")
    public ResponseEntity<Category> getCategoryById(@PathVariable Long id) {
        logger.info("Solicitud recibida: obtener categoría con ID={}", id);
        return categoryService.getCategoryByIdResponse(id);
    }

    // ================================
    // ACTUALIZAR CATEGORÍA
    // ================================
    @PutMapping("/{id}")
    public ResponseEntity<Category> updateCategory(
            @PathVariable Long id,
            @RequestBody Category category) {
        logger.info("Solicitud recibida: actualizar categoría ID={}", id);
        return categoryService.updateCategory(id, category);
    }

    // ================================
    // ELIMINAR CATEGORÍA POR ID
    // ================================
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteCategory(@PathVariable Long id) {
        logger.info("Eliminando categoría con ID={}", id);

        categoryService.deleteCategory(id);

        logger.info("Categoría con ID={} eliminada correctamente.", id);
        return ResponseEntity.ok("Categoría eliminada exitosamente");
    }

    // ================================
    // ELIMINAR TODAS LAS CATEGORÍAS
    // ================================
    @DeleteMapping
    public ResponseEntity<String> deleteAllCategories() {
        logger.info("Solicitud recibida: eliminar TODAS las categorías.");

        categoryService.deleteAllCategories();

        logger.info("Todas las categorías fueron eliminadas correctamente.");
        return ResponseEntity.ok("Todas las categorías fueron eliminadas correctamente");
    }
}
