package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserMemoryResponse {
  private Long id;
  private String content;
}
