package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.interfaces.SalesAssistant;
import org.springframework.stereotype.Service;

@Service
public class LlmChatService {

    private final SalesAssistant salesAssistant;

    public LlmChatService(SalesAssistant salesAssistant) {
        this.salesAssistant = salesAssistant;
    }

    public String ask (String userMessage) {
        return salesAssistant.chat(userMessage);
    }
}
