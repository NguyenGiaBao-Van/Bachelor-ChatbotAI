package com.Bachelor.ChatbotAI.ai_chatbot_system.config.controllers;

import com.Bachelor.ChatbotAI.ai_chatbot_system.config.loginDto.LoginRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.config.loginDto.LoginResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.config.service.AuthService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.config.service.JWTService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JWTService jwtService;

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest loginRequest) {

        User user = authService.login(loginRequest);

        String token = jwtService.generateToken(user.getUsername(), user.getRole().name());


        return new LoginResponse(
                "Login successful",
                user.getUsername(),
                user.getRole().name(),
                token
        );
    }
}
