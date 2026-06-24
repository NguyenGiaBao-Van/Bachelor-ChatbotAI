package com.Bachelor.ChatbotAI.ai_chatbot_system.repository;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.SalesDataset;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SalesDatasetRepository extends JpaRepository<SalesDataset, UUID> {

  List<SalesDataset> findByIsDeletedFalseOrderByUpdatedAtDesc();

  Optional<SalesDataset> findByIdAndIsDeletedFalse(UUID id);

  List<SalesDataset> findByIsDeletedFalseOrderByUploadedAtDesc();
}
