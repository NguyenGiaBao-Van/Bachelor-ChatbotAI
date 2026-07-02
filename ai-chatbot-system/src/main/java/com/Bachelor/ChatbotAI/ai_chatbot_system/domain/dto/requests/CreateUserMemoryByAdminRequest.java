package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateUserMemoryByAdminRequest {
  private String username;
  private String content;
}
