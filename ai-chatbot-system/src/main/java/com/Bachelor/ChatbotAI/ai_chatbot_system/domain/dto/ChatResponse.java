package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.UUID;

@Data
@AllArgsConstructor
public class ChatResponse {
    private UUID conversationId;
    private String answer;
}
