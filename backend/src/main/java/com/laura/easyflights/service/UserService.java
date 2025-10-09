package com.laura.easyflights.service;

import java.util.*;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.laura.easyflights.controller.EmailServer;
import com.laura.easyflights.dto.LoginRequest;
import com.laura.easyflights.model.Product;
import com.laura.easyflights.model.User;
import com.laura.easyflights.repository.ProductRepository;
import com.laura.easyflights.repository.UserRepository;
import com.laura.easyflights.security.JwtTokenUtil;

@Service
public class UserService {

    private static final Logger logger = LoggerFactory.getLogger(UserService.class);

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailServer emailServer;
    private final JwtTokenUtil jwtTokenUtil;

    public UserService(UserRepository userRepository,
                       ProductRepository productRepository,
                       PasswordEncoder passwordEncoder,
                       EmailServer emailServer,
                       JwtTokenUtil jwtTokenUtil) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailServer = emailServer;
        this.jwtTokenUtil = jwtTokenUtil;
    }

    // ======================
    // LISTAR USUARIOS
    // ======================
    public List<User> findAllUsers() {
        logger.info("Consultando lista completa de usuarios...");
        List<User> users = userRepository.findAll();
        logger.info("Se encontraron {} usuarios registrados", users.size());
        return users;
    }

    // ======================
    // REGISTRAR USUARIO
    // ======================
    public User registerNewUser(User user) {
        logger.info("Intentando registrar nuevo usuario con correo: {}", user.getEmail());

        Optional<User> existingUser = userRepository.findByEmail(user.getEmail());
        if (existingUser.isPresent()) {
            logger.warn("Intento de registro duplicado para correo: {}", user.getEmail());
            throw new IllegalArgumentException("El correo ya está registrado");
        }

        // Asignar rol administrador si aplica
        user.setIsAdmin(user.getEmail().equalsIgnoreCase("admin@gmail.com"));
        logger.info("Usuario '{}' asignado como administrador: {}", user.getEmail(), user.getIsAdmin());

        // Hashear contraseña
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Enviar correo de confirmación
        try {
            emailServer.sendConfirmationEmail(user.getEmail(), user.getFirstName());
            logger.info("Correo de confirmación enviado exitosamente a {}", user.getEmail());
        } catch (Exception e) {
            logger.error("Error al enviar correo de confirmación a {}: {}", user.getEmail(), e.getMessage());
        }

        // Guardar usuario
        User savedUser = userRepository.save(user);
        logger.info("Usuario registrado correctamente con ID={}", savedUser.getId());
        return savedUser;
    }

    // ======================
    // LOGIN CON TOKEN JWT
    // ======================
    public Map<String, Object> login(LoginRequest loginRequest) {
        logger.info("Intentando login para el correo {}", loginRequest.getEmaill());

        Optional<User> optionalUser = userRepository.findByEmail(loginRequest.getEmaill());
        if (optionalUser.isEmpty()) {
            logger.warn("Intento de login con correo no registrado: {}", loginRequest.getEmaill());
            throw new IllegalArgumentException("Usuario no encontrado");
        }

        User user = optionalUser.get();

        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            logger.warn("Contraseña incorrecta para usuario {}", user.getEmail());
            throw new IllegalArgumentException("Contraseña incorrecta");
        }

        // Generar token JWT
        String token = jwtTokenUtil.generateToken(user.getEmail());
        logger.info("Token JWT generado exitosamente para usuario {}", user.getEmail());

        // Preparar respuesta
        Map<String, Object> response = new HashMap<>();
        Map<String, Object> userData = new HashMap<>();

        userData.put("id", user.getId());
        userData.put("firstName", user.getFirstName());
        userData.put("lastName", user.getLastName());
        userData.put("email", user.getEmail());
        userData.put("isAdmin", user.getIsAdmin());

        response.put("token", token);
        response.put("user", userData);

        logger.info("Login exitoso para usuario {} (ID={})", user.getEmail(), user.getId());
        return response;
    }

    // ======================
    // FAVORITOS
    // ======================
    public List<Product> getFavorites(Long userId) {
        logger.info("Obteniendo lista de favoritos para usuario ID={}", userId);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    logger.error("Usuario no encontrado con ID={}", userId);
                    return new RuntimeException("Usuario no encontrado");
                });

        List<Product> favorites = user.getFavorites();
        logger.info("Usuario ID={} tiene {} productos favoritos", userId, favorites.size());
        return favorites;
    }

    public void addFavorites(Long userId, Long productId) {
        logger.info("Agregando producto ID={} a favoritos del usuario ID={}", productId, userId);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    logger.error("Usuario no encontrado con ID={}", userId);
                    return new RuntimeException("Usuario no encontrado");
                });

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> {
                    logger.error("Producto no encontrado con ID={}", productId);
                    return new RuntimeException("Producto no encontrado");
                });

        if (!user.getFavorites().contains(product)) {
            user.getFavorites().add(product);
            userRepository.save(user);
            logger.info("Producto ID={} agregado exitosamente a los favoritos del usuario ID={}", productId, userId);
        } else {
            logger.warn("El producto ID={} ya estaba en los favoritos del usuario ID={}", productId, userId);
        }
    }

    public void removeFavorite(Long userId, Long productId) {
        logger.info("Eliminando producto ID={} de los favoritos del usuario ID={}", productId, userId);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    logger.error("Usuario no encontrado con ID={}", userId);
                    return new RuntimeException("Usuario no encontrado");
                });

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> {
                    logger.error("Producto no encontrado con ID={}", productId);
                    return new RuntimeException("Producto no encontrado");
                });

        user.getFavorites().remove(product);
        userRepository.save(user);
        logger.info("Producto ID={} eliminado de favoritos del usuario ID={}", productId, userId);
    }

    // ======================
    // UTILITARIOS
    // ======================
    public Optional<User> findByEmail(String email) {
        logger.info("Buscando usuario por correo: {}", email);
        return userRepository.findByEmail(email);
    }

    public void deleteUser(Long id) {
        logger.info("Eliminando usuario con ID={}", id);
        userRepository.deleteById(id);
        logger.info("Usuario con ID={} eliminado correctamente", id);
    }
}
