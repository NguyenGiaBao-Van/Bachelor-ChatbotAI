package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses;

import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UsersManagementResponse {
  private Long id;
  private String username;
  private boolean isActive;
  private String role;
  private LocalDateTime createdAt;
  private LocalDateTime updatedAt;
}
