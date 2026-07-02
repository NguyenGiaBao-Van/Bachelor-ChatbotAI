package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DatasetPreviewResponse {
  private List<String> headers;
  private List<List<String>> rows;
}
