package com.Bachelor.ChatbotAI.ai_chatbot_system.config.loginDto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ErrorResponse {

    private boolean ok;
    private String message;
}
