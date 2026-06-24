package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses;

import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConversationResponse {

  private UUID id;
  private String title;
  private UUID selectedDatasetId;
  private String selectedDatasetName;
}
