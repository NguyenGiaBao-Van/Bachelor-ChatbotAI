package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services;

import java.util.List;

public interface EmbeddingService {
  List<Double> embed(String text);
}
