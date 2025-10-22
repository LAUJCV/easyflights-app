package com.laura.easyflights.controller;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.springframework.security.core.Authentication;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.laura.easyflights.dto.LoginRequest;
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
    public ResponseEntity<List<User>> getAllUsers() {
        logger.info("Solicitud recibida para obtener todos los usuarios.");

        List<User> users = userService.findAllUsers();

        if (users.isEmpty()) {
            logger.info("No hay usuarios registrados en el sistema.");
            return ResponseEntity.noContent().build();
        }

        logger.info("Se recuperaron {} usuarios correctamente.", users.size());
        return ResponseEntity.ok(users);
    }

    // ================================
    // REGISTRO DE USUARIO
    // ================================
    @PostMapping("/register")
    public ResponseEntity<User> registerUser(@RequestBody User user) {
        logger.info("Solicitud recibida para registrar nuevo usuario con email={}", user.getEmail());

        if (user.getEmail() == null || user.getPassword() == null) {
            throw new IllegalArgumentException("Debe proporcionar un email y una contraseña válidos.");
        }

        User newUser = userService.registerNewUser(user);

        logger.info("Usuario registrado correctamente con ID={} y email={}", newUser.getId(), newUser.getEmail());
        return ResponseEntity.status(HttpStatus.CREATED).body(newUser);
    }

    // ================================
    // LOGIN (DEVUELVE TOKEN JWT)
    // ================================
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> loginUser(@RequestBody LoginRequest loginRequest) {
        logger.info("Intento de inicio de sesión para el usuario con email={}", loginRequest.getEmail());

        if (loginRequest.getEmail() == null || loginRequest.getPassword() == null) {
            throw new IllegalArgumentException("Debe proporcionar un email y contraseña.");
        }

        Map<String, Object> response = userService.login(loginRequest);

        logger.info("Inicio de sesión exitoso para el usuario con email={}", loginRequest.getEmail());
        return ResponseEntity.ok(response);
    }

    // ================================
    // ELIMINAR USUARIO
    // ================================
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        logger.info("Solicitud recibida para eliminar usuario con ID={}", id);

        userService.deleteUser(id);

        logger.info("Usuario con ID={} eliminado correctamente.", id);
        return ResponseEntity.ok("Usuario eliminado correctamente");
    }

    // ================================
    // FAVORITOS (PROTEGIDO)
    // ================================

    @PostMapping("/{userId}/favorites/{productId}")
    public ResponseEntity<String> addFavorites(
            @PathVariable Long userId,
            @PathVariable Long productId,
            Authentication auth) {

        return userService.addFavorites(userId, productId, auth);
    }

    @GetMapping("/{userId}/favorites")
    public ResponseEntity<?> getUserFavorites(@PathVariable Long userId, Authentication auth) {
        logger.info("Solicitud para obtener favoritos del usuario ID={}", userId);
        return userService.getUserFavorites(userId, auth);
    }

    @DeleteMapping("/{userId}/favorites/{productId}")
    public ResponseEntity<String> removeFavorites(@PathVariable Long userId, @PathVariable Long productId) {
        logger.info("Solicitud para eliminar producto ID={} de favoritos del usuario ID={}", productId, userId);

        userService.removeFavorite(userId, productId);

        logger.info("Producto ID={} eliminado correctamente de favoritos del usuario ID={}", productId, userId);
        return ResponseEntity.ok("Producto eliminado de favoritos");
    }
}
