package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SalesDatasetResponse {
    private UUID id;
    private String name;
    private String originalFileName;
    private String storedFileName;
    private String filePath;
    private String fileType;
    private String description;
    private String ownerUsername;
    private LocalDateTime uploadedAt;
    private LocalDateTime updatedAt;
}
