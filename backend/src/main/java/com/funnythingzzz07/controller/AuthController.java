package com.funnythingzzz07.controller;

import com.funnythingzzz07.config.JwtService;
import com.funnythingzzz07.dto.ApiDtos.LoginRequest;
import com.funnythingzzz07.dto.ApiDtos.LoginResponse;
import com.funnythingzzz07.entity.AdminUser;
import com.funnythingzzz07.repository.AdminUserRepository;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AdminUserRepository adminRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
        AdminUserRepository adminRepo,
        PasswordEncoder passwordEncoder,
        JwtService jwtService
    ) {
        this.adminRepo = adminRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        AdminUser admin = adminRepo.findByEmailIgnoreCase(request.email().trim()).orElse(null);
        if (admin == null || !passwordEncoder.matches(request.password(), admin.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Invalid email or password"));
        }
        String token = jwtService.generateToken(admin.getEmail(), admin.getRole());
        return ResponseEntity.ok(new LoginResponse(token, admin.getEmail(), admin.getRole()));
    }

    @GetMapping("/me")
    public Map<String, Object> me(Authentication authentication) {
        return Map.of(
            "email", authentication.getName(),
            "authorities", authentication.getAuthorities().stream().map(Object::toString).toList()
        );
    }
}
