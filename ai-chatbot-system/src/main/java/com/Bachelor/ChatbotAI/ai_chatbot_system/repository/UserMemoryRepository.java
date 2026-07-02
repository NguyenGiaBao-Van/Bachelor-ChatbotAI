package com.Bachelor.ChatbotAI.ai_chatbot_system.repository;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.UserMemory;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserMemoryRepository extends JpaRepository<UserMemory, Long> {
  List<UserMemory> findByUserOrderByUpdatedAtDesc(User user);

  boolean existsByUserAndContent(User user, String content);

  List<UserMemory> findAllByOrderByUpdatedAtDesc();
}
