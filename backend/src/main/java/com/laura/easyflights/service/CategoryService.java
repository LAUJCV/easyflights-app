package com.laura.easyflights.service;

import java.io.File;
import java.io.IOException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.laura.easyflights.model.Category;
import com.laura.easyflights.model.CategoryImage;
import com.laura.easyflights.repository.CategoryRepository;

@Service
public class CategoryService {

    private static final Logger logger = LoggerFactory.getLogger(CategoryService.class);
    private static final String UPLOAD_DIR = System.getProperty("user.dir") + "/uploads";

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    // ====================================
    // LISTAR TODAS LAS CATEGORÍAS
    // ====================================
    public List<Category> getAllCategories() {
        logger.info("Obteniendo todas las categorías registradas...");
        List<Category> categories = categoryRepository.findAll();
        logger.info("Se encontraron {} categorías", categories.size());
        return categories;
    }

    // ====================================
    // CREAR CATEGORÍA CON IMAGEN
    // ====================================
    public Category createCategoryWithImage(String title, String description, MultipartFile imageFile)
            throws IOException {

        logger.info("Iniciando creación de categoría con título='{}'", title);

        if (title == null || title.trim().isEmpty()) {
            logger.warn("Intento de creación fallido: título nulo o vacío");
            throw new IllegalArgumentException("El título de la categoría es obligatorio");
        }
        if (description == null || description.trim().isEmpty()) {
            logger.warn("Intento de creación fallido: descripción nula o vacía");
            throw new IllegalArgumentException("La descripción de la categoría es obligatoria");
        }

        String normalizedTitle = title.trim().toLowerCase();
        if (categoryRepository.existsByTitleIgnoreCase(normalizedTitle)) {
            logger.warn("Ya existe una categoría con el título '{}'", normalizedTitle);
            throw new RuntimeException("Ya existe una categoría con el título: " + title);
        }

        // Crear carpeta si no existe
        File dir = new File(UPLOAD_DIR);
        if (!dir.exists()) {
            boolean created = dir.mkdirs();
            logger.info("Directorio de carga creado: {}", created);
        }

        // Nombre del archivo
        String fileName = UUID.randomUUID() + "_" + imageFile.getOriginalFilename();
        if (fileName == null || fileName.trim().isEmpty()) {
            throw new IllegalArgumentException("Debe adjuntar una imagen válida");
        }

        // Ruta absoluta donde se guarda la imagen
        String filePath = UPLOAD_DIR + File.separator + fileName;
        logger.info("Guardando imagen en {}", filePath);

        // Guardar físicamente el archivo
        imageFile.transferTo(new File(filePath));

        // Crear la categoría primero
        Category category = new Category();
        category.setTitle(title.trim());
        category.setDescription(description.trim());

        // Crear y asociar la imagen
        CategoryImage imageCategory = new CategoryImage();
        imageCategory.setUrl("/uploads" + fileName);
        imageCategory.setCategory(category);
        category.setImage(imageCategory);

        Category saved = categoryRepository.save(category);
        logger.info("Categoría '{}' creada exitosamente con ID={}", saved.getTitle(), saved.getId());
        return saved;
    }

    // ====================================
    // BUSCAR CATEGORÍA POR ID
    // ====================================
    public ResponseEntity<Category> getCategoryByIdResponse(Long id) {
        Optional<Category> categoryOpt = categoryRepository.findById(id);

        if (categoryOpt.isEmpty()) {
            logger.warn("Categoría con ID={} no encontrada.", id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        logger.info("Categoría ID={} encontrada correctamente.", id);
        return ResponseEntity.ok(categoryOpt.get());
    }

    // ================================
    // ACTUALIZAR CATEGORÍA
    // ================================
    public ResponseEntity<Category> updateCategory(Long id, Category updatedCategory) {
        Category existing = categoryRepository.findById(id).orElse(null);

        if (existing == null) {
            logger.warn("Categoría con ID={} no encontrada.", id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        if (updatedCategory.getTitle() != null && !updatedCategory.getTitle().isBlank()) {
            existing.setTitle(updatedCategory.getTitle());
        }

        if (updatedCategory.getDescription() != null && !updatedCategory.getDescription().isBlank()) {
            existing.setDescription(updatedCategory.getDescription());
        }

        Category saved = categoryRepository.save(existing);
        logger.info("Categoría ID={} actualizada correctamente", saved.getId());
        return ResponseEntity.ok(saved);
    }

    // ====================================
    // ELIMINAR CATEGORÍA POR ID
    // ====================================
    public void deleteCategory(Long id) {
        logger.info("Intentando eliminar categoría con ID={}", id);

        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Categoría con ID={} no encontrada", id);
                    return new RuntimeException("Categoría no encontrada");
                });

        if (category.getProducts() != null && !category.getProducts().isEmpty()) {
            logger.warn("No se puede eliminar la categoría con ID={} porque tiene productos asociados", id);
            throw new IllegalStateException("No se puede eliminar la categoría porque tiene productos asociados");
        }

        categoryRepository.delete(category);
        logger.info("Categoría con ID={} eliminada correctamente", id);
    }

    // ====================================
    // ELIMINAR TODAS LAS CATEGORÍAS
    // ====================================
    public void deleteAllCategories() {
        logger.warn("Eliminando todas las categorías del sistema...");
        categoryRepository.deleteAll();
        logger.info("Todas las categorías fueron eliminadas correctamente.");
    }
}
