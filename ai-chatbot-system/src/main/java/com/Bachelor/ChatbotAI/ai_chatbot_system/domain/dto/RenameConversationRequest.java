package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RenameConversationRequest {
    private String title;
}
