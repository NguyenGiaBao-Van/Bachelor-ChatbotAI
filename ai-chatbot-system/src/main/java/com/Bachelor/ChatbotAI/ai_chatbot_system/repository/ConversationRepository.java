package com.Bachelor.ChatbotAI.ai_chatbot_system.repository;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.Conversation;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ConversationRepository extends JpaRepository<Conversation, UUID> {
    List<Conversation> findByUserAndIsDeletedFalseOrderByUpdatedAtDesc(User user);

    Optional<Conversation> findByIdAndIsDeletedFalse(UUID id);

    boolean existsByUserAndTitleAndIsDeletedFalse(User user, String title);

    boolean existsByUserAndTitleAndIsDeletedFalseAndIdNot (User user, String title, UUID id);
}
