package com.Bachelor.ChatbotAI.ai_chatbot_system.config.loginDto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LoginResponse {
    private String message;
    private String username;
    private String role;
    private String token;
}
