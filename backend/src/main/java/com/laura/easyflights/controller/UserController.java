package com.laura.easyflights.controller;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.laura.easyflights.dto.LoginRequest;
import com.laura.easyflights.model.Product;
import com.laura.easyflights.model.User;
import com.laura.easyflights.service.UserService;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {

    private static final Logger logger = LoggerFactory.getLogger(UserController.class);

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // ================================
    // OBTENER TODOS LOS USUARIOS
    // ================================
    @GetMapping
    public ResponseEntity<?> getAllUsers() {
        logger.info("Solicitud recibida para obtener todos los usuarios");

        try {
            List<User> users = userService.findAllUsers();
            if (users.isEmpty()) {
                logger.info("No hay usuarios registrados en el sistema.");
                return ResponseEntity.noContent().build();
            }
            logger.info("Se recuperaron {} usuarios correctamente.", users.size());
            return ResponseEntity.ok(users);

        } catch (Exception e) {
            logger.error("Error al obtener la lista de usuarios: {}", e.getMessage());
            return ResponseEntity.internalServerError()
                    .body("Error al obtener usuarios: " + e.getMessage());
        }
    }

    // ================================
    // REGISTRO DE USUARIO
    // ================================
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        logger.info("Solicitud recibida para registrar nuevo usuario con email={}", user.getEmail());

        try {
            User newUser = userService.registerNewUser(user);
            logger.info("Usuario registrado correctamente con ID={} y email={}", newUser.getId(), newUser.getEmail());
            return ResponseEntity.status(HttpStatus.CREATED).body(newUser);

        } catch (IllegalArgumentException e) {
            logger.warn("Intento de registro fallido para email={} - motivo: {}", user.getEmail(), e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error al registrar usuario con email={}: {}", user.getEmail(), e.getMessage());
            return ResponseEntity.internalServerError()
                    .body("Error al registrar el usuario: " + e.getMessage());
        }
    }

    // ================================
    // LOGIN (DEVUELVE TOKEN JWT)
    // ================================
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody LoginRequest loginRequest) {
        logger.info("Intento de inicio de sesión para el usuario con email={}", loginRequest.getEmaill());

        try {
            Map<String, Object> response = userService.login(loginRequest);
            logger.info("Inicio de sesión exitoso para el usuario con email={}", loginRequest.getEmaill());
            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            logger.warn("Error de autenticación para email={}: {}", loginRequest.getEmaill(), e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error inesperado durante el login para email={}: {}", loginRequest.getEmaill(), e.getMessage());
            return ResponseEntity.internalServerError()
                    .body("Error al iniciar sesión: " + e.getMessage());
        }
    }

    // ================================
    // ELIMINAR USUARIO
    // ================================
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        logger.info("Solicitud recibida para eliminar usuario con ID={}", id);

        try {
            userService.deleteUser(id);
            logger.info("Usuario con ID={} eliminado correctamente.", id);
            return ResponseEntity.ok("Usuario eliminado correctamente");

        } catch (RuntimeException e) {
            logger.warn("Intento de eliminación fallido - usuario ID={} no encontrado: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error al eliminar usuario con ID={}: {}", id, e.getMessage());
            return ResponseEntity.internalServerError()
                    .body("Error al eliminar usuario: " + e.getMessage());
        }
    }

    // ================================
    // FAVORITOS (PROTEGIDO)
    // ================================
    @GetMapping("/{id}/favorites")
    public ResponseEntity<?> getFavorites(@PathVariable Long id) {
        logger.info("Solicitud para obtener favoritos del usuario ID={}", id);

        try {
            List<Product> favorites = userService.getFavorites(id);
            logger.info("El usuario ID={} tiene {} productos en favoritos.", id, favorites.size());
            return ResponseEntity.ok(favorites);

        } catch (RuntimeException e) {
            logger.warn("No se encontraron favoritos para usuario ID={}: {}", id, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());

        } catch (Exception e) {
            logger.error("Error al obtener favoritos del usuario ID={}: {}", id, e.getMessage());
            return ResponseEntity.internalServerError()
                    .body("Error al obtener favoritos: " + e.getMessage());
        }
    }

    @PostMapping("/{userId}/favorites/{productId}")
    public ResponseEntity<?> addFavorites(@PathVariable Long userId, @PathVariable Long productId) {
        logger.info("Solicitud para agregar producto ID={} a favoritos del usuario ID={}", productId, userId);

        try {
            userService.addFavorites(userId, productId);
            logger.info("Producto ID={} agregado correctamente a favoritos del usuario ID={}", productId, userId);
            return ResponseEntity.ok("Producto agregado a favoritos");

        } catch (Exception e) {
            logger.error("Error al agregar producto ID={} a favoritos del usuario ID={}: {}", productId, userId, e.getMessage());
            return ResponseEntity.internalServerError()
                    .body("Error al agregar favorito: " + e.getMessage());
        }
    }

    @DeleteMapping("/{userId}/favorites/{productId}")
    public ResponseEntity<?> removeFavorites(@PathVariable Long userId, @PathVariable Long productId) {
        logger.info("Solicitud para eliminar producto ID={} de favoritos del usuario ID={}", productId, userId);

        try {
            userService.removeFavorite(userId, productId);
            logger.info("Producto ID={} eliminado correctamente de favoritos del usuario ID={}", productId, userId);
            return ResponseEntity.ok("Producto eliminado de favoritos");

        } catch (Exception e) {
            logger.error("Error al eliminar producto ID={} de favoritos del usuario ID={}: {}", productId, userId, e.getMessage());
            return ResponseEntity.internalServerError()
                    .body("Error al eliminar favorito: " + e.getMessage());
        }
    }
}
