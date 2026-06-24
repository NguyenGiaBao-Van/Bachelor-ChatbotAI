package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.utils;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;

public class EmbeddingJsonUtils {

  private static final ObjectMapper objectMapper = new ObjectMapper();

  public static String toJson(List<Double> embedding) {
    try {
      return objectMapper.writeValueAsString(embedding);
    } catch (JsonProcessingException e) {
      throw new RuntimeException("Fail to serial embedding ", e);
    }
  }

  public static List<Double> fromJson(String json) {
    try {
      return objectMapper.readValue(json, new TypeReference<List<Double>>() {});
    } catch (JsonProcessingException e) {
      throw new RuntimeException("Failed to deserialize embedding", e);
    }
  }
}
