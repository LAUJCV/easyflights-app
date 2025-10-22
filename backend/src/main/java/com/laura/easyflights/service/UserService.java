package com.laura.easyflights.service;

import java.util.*;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.security.core.Authentication;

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

        logger.info("Registrando usuario '{}', ¿es admin?: {}", user.getEmail(), user.getIsAdmin());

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
        logger.info("🔐 Intentando iniciar sesión con email={}", loginRequest.getEmail());

        // 1️⃣ Buscar usuario por email
        User userEntity = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> {
                    logger.warn("Usuario con email={} no encontrado", loginRequest.getEmail());
                    return new RuntimeException("Usuario no encontrado");
                });

        // 2️⃣ Validar contraseña
        if (!passwordEncoder.matches(loginRequest.getPassword(), userEntity.getPassword())) {
            logger.warn("Contraseña incorrecta para el usuario con email={}", loginRequest.getEmail());
            throw new RuntimeException("Credenciales inválidas");
        }

        // 3️⃣ Crear authorities según el rol del usuario
        List<SimpleGrantedAuthority> authorities = new ArrayList<>();

        if (userEntity.getIsAdmin()) {
            authorities.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
        } else {
            authorities.add(new SimpleGrantedAuthority("ROLE_USER"));
        }

        // Crear objeto UserDetails (de Spring Security)
        UserDetails userDetails = new org.springframework.security.core.userdetails.User(
                userEntity.getEmail(),
                userEntity.getPassword(),
                authorities);

        // Generar token JWT con roles
        String token = jwtTokenUtil.generateToken(userDetails);

        // Log bonito
        logger.info("✅ Usuario autenticado: {} | Roles: {}", userEntity.getEmail(), authorities);

        // Crear respuesta para el frontend
        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("userId", userEntity.getId());
        response.put("email", userEntity.getEmail());
        response.put("roles", authorities);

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

    public ResponseEntity<String> addFavorites(Long userId, Long productId, Authentication auth) {
        try {
            String emailAutenticado = auth.getName();
            logger.info("Token recibido de usuario autenticado: {}", emailAutenticado);

            User user = userRepository.findByEmail(emailAutenticado)
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

            // Evita que un usuario modifique los favoritos de otro
            if (!user.getId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("No tienes permiso para modificar los favoritos de otro usuario");
            }

            // Lógica real de agregar favorito
            user.getFavorites().add(productRepository.findById(productId)
                    .orElseThrow(() -> new RuntimeException("Producto no encontrado")));

            userRepository.save(user);

            logger.info("Producto ID={} agregado correctamente a favoritos del usuario ID={}", productId, userId);
            return ResponseEntity.ok("Producto agregado a favoritos");

        } catch (Exception e) {
            logger.error("Error al agregar favorito para usuario ID={}: {}", userId, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al agregar favorito: " + e.getMessage());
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

    public ResponseEntity<?> getUserFavorites(Long userId, Authentication auth) {
        try {
            String emailAutenticado = auth.getName();
            User user = userRepository.findByEmail(emailAutenticado)
                    .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

            if (!user.getId().equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("No tienes permiso para ver los favoritos de otro usuario");
            }

            List<?> favorites = user.getFavorites() != null ? user.getFavorites() : List.of();

            logger.info("Favoritos obtenidos correctamente para usuario ID={}", userId);
            return ResponseEntity.ok(favorites);

        } catch (Exception e) {
            logger.error("Error al obtener favoritos del usuario ID={}: {}", userId, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al obtener favoritos: " + e.getMessage());
        }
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
