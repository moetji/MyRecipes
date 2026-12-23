
package com.recipe.myrecipe.controllers;

import com.recipe.myrecipe.entity.Admin;
import com.recipe.myrecipe.services.JwtService;
import com.recipe.myrecipe.services.AdminService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin
public class AdminController {

    private final AdminService adminService;
    private final JwtService jwtService;

    public AdminController(AdminService adminService,
                           JwtService jwtService) {
        this.adminService = adminService;
        this.jwtService = jwtService;
    }

    // Admin login
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request) {

        try {
            // Check the admin's email and password
            Admin admin = adminService.login(
                    request.getEmail(),
                    request.getPassword()
            );

            // Generate JWT authentication token
            String token = jwtService.generateToken(
                    admin.getEmail()
            );

            // Create login response
            Map<String, Object> response = new HashMap<>();

            response.put("message", "Login successful");
            response.put("token", token);
            response.put("email", admin.getEmail());

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {

            Map<String, String> error = new HashMap<>();

            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(error);
        }
    }

    // Login request data
    public static class LoginRequest {

        private String email;
        private String password;

        public LoginRequest() {
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }
}
