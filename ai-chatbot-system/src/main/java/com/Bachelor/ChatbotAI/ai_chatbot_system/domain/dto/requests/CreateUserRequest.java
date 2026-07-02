package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateUserRequest {
  private String username;
  private String password;
  private String role;
}
