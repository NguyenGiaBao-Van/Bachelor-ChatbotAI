package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses;

import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ChatResponse {
  private UUID conversationId;
  private String answer;
}
