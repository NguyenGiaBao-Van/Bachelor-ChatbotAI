package com.Bachelor.ChatbotAI.ai_chatbot_system.repository;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.ChatMessage;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.Conversation;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
  List<ChatMessage> findByConversationOrderByMessageOrderAsc(Conversation conversation);

  long countByConversation(Conversation conversation);
}
