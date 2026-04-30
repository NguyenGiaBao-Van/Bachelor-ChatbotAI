package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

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
