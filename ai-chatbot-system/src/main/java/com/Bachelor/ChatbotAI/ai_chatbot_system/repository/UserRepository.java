package com.Bachelor.ChatbotAI.ai_chatbot_system.repository;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    boolean existsByUsername(String username);
}
