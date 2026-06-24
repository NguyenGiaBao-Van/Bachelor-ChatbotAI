package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.interfaces;

import dev.langchain4j.service.SystemMessage;
import dev.langchain4j.service.spring.AiService;

@AiService
public interface SalesAssistant {

  @SystemMessage(
      """
            You are an AI assistant for sales data analysis.
            Answer clearly, professionally, and concisely.
            If the user asks outside the available business context, say so honestly.
            """)
  String chat(String userMessage);
}
