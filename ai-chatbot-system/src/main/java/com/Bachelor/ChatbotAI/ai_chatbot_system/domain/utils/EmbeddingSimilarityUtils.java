package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.utils;

import java.util.List;

public class EmbeddingSimilarityUtils {

  public static double cosineSimilarity(List<Double> a, List<Double> b) {
    if (a == null || b == null || a.size() != b.size() || a.isEmpty()) {
      return 0.0;
    }

    double dotProduct = 0.0;
    double normA = 0.0;
    double normB = 0.0;

    for (int i = 0; i < a.size(); i++) {
      dotProduct += a.get(i) * b.get(i);
      normA += a.get(i) * a.get(i);
      normB += b.get(i) * b.get(i);
    }

    if (normA == 0.0 || normB == 0.0) {
      return 0.0;
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}
