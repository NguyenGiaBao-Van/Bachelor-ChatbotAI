package com.Bachelor.ChatbotAI.ai_chatbot_system.config.controllers;

import com.Bachelor.ChatbotAI.ai_chatbot_system.config.loginDto.ErrorResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.config.loginDto.LoginRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.config.loginDto.LoginResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.config.securityServices.AuthService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.config.securityServices.JWTService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JWTService jwtService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {

        try {
            User user = authService.login(loginRequest);

            String token = jwtService.generateToken(user.getUsername(), user.getRole().name());


            return ResponseEntity.ok( new LoginResponse(
                    "Login successful",
                    user.getUsername(),
                    user.getRole().name(),
                    token
            ));
        } catch (RuntimeException runtimeException) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ErrorResponse(false, runtimeException.getMessage()));
        }

    }
}
