package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses;

import java.time.LocalDateTime;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConversationsManagementResponse {
  private UUID id;
  private String title;
  private String ownerUsername;
  private String selectedDatasetName;
  private LocalDateTime createdAt;
  private LocalDateTime updatedAt;
}
