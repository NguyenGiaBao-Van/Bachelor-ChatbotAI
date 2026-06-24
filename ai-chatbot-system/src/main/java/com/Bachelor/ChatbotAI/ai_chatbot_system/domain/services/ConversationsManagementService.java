package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses.ConversationsManagementResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.Conversation;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.ConversationRepository;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.UserRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ConversationsManagementService {

  private final ConversationRepository conversationRepository;
  private final UserRepository userRepository;
  private final ChatService chatService;

  @Transactional(readOnly = true)
  public List<ConversationsManagementResponse> getAllConversations() {
    return conversationRepository.findByIsDeletedFalseOrderByUpdatedAtDesc().stream()
        .map(this::mapToConversationManagementResponse)
        .toList();
  }

  private ConversationsManagementResponse mapToConversationManagementResponse(
      Conversation conversation) {
    return ConversationsManagementResponse.builder()
        .id(conversation.getId())
        .title(conversation.getTitle())
        .ownerUsername(conversation.getUser().getUsername())
        .selectedDatasetName(
            conversation.getSelectedDataset() != null
                ? conversation.getSelectedDataset().getName()
                : null)
        .createdAt(conversation.getCreatedAt())
        .updatedAt(conversation.getUpdatedAt())
        .build();
  }
}
