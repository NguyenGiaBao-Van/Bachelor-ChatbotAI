package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses.ChatResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.ChatMessage;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.Conversation;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.SalesDataset;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.enums.SenderType;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.ChatMessageRepository;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.ConversationRepository;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.SalesDatasetRepository;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatService {
  private final ConversationRepository conversationRepository;
  private final ChatMessageRepository chatMessageRepository;
  private final SalesDatasetRepository salesDatasetRepository;

  private final LlmChatService llmChatService;
  private final DatasetContextService datasetContextService;

  private final UserMemoryService userMemoryService;

  private final MemoryExtractionService memoryExtractionService;

  @Transactional
  public Conversation createConversation(User user, String title) {

    String normalizedTitle = (title == null || title.isBlank()) ? "New Chat" : title.trim();
    String finalTitle = generateUniqueConversationTitle(user, normalizedTitle, null);
    Conversation conversation = Conversation.builder().user(user).title(finalTitle).build();

    log.info("New conversation has been created!");
    return conversationRepository.save(conversation);
  }

  @Transactional(readOnly = true)
  public List<Conversation> getUserConversations(User user) {
    return conversationRepository.findByUserAndIsDeletedFalseOrderByUpdatedAtDesc(user);
  }

  @Transactional(readOnly = true)
  public Conversation getConversationForUser(User user, UUID conversationId) {
    Conversation conversation =
        conversationRepository
            .findByIdAndIsDeletedFalse(conversationId)
            .orElseThrow(() -> new RuntimeException("Conversation not found"));

    validateConversationOwnership(user, conversation);
    return conversation;
  }

  @Transactional(readOnly = true)
  public List<ChatMessage> getChatMessages(Conversation conversation) {
    return chatMessageRepository.findByConversationOrderByMessageOrderAsc(conversation);
  }

  @Transactional
  public ChatResponse sendMessage(Conversation conversation, String userMessage) {

    int nextOrder = (int) chatMessageRepository.countByConversation(conversation) + 1;

    ChatMessage userMsg =
        ChatMessage.builder()
            .conversation(conversation)
            .senderType(SenderType.USER)
            .content(userMessage)
            .messageOrder(nextOrder)
            .build();
    chatMessageRepository.save(userMsg);

    String finalPrompt;

    List<String> extractedMemories = memoryExtractionService.extractMemories(userMessage);

    for (String memory : extractedMemories) {
      userMemoryService.createMemoryIfNotExists(conversation.getUser(), memory);
    }

    String memoryContext =
        userMemoryService.buildRelevantMemoryContext(conversation.getUser(), userMessage, 3);

    try {
      if (conversation.getSelectedDataset() != null) {
        String datasetContext =
            datasetContextService.buildDatasetContext(conversation.getSelectedDataset());
        finalPrompt = buildPromptWithDataset(memoryContext, datasetContext, userMessage);
      } else {
        finalPrompt = buildPromptWithoutDataset(memoryContext, userMessage);
      }
    } catch (IOException e) {
      throw new RuntimeException("Failed to read selected dataset", e);
    }

    String botAnswer = llmChatService.ask(finalPrompt);

    ChatMessage botMsg =
        ChatMessage.builder()
            .conversation(conversation)
            .senderType(SenderType.BOT)
            .content(botAnswer)
            .messageOrder(nextOrder + 1)
            .build();
    chatMessageRepository.save(botMsg);

    conversation.setUpdatedAt(LocalDateTime.now());
    conversationRepository.save(conversation);

    log.info("New message has been sent in conversation '{}'", conversation.getId());
    return new ChatResponse(conversation.getId(), botAnswer);
  }

  @Transactional
  public Conversation renameConversation(User user, UUID conversationId, String newTitle) {
    Conversation conversation = getConversationForUser(user, conversationId);

    String normalizedTitle =
        (newTitle == null || newTitle.isBlank()) ? "New Chat" : newTitle.trim();

    String finalTitle = generateUniqueConversationTitle(user, normalizedTitle, conversationId);

    conversation.setTitle(finalTitle);
    conversation.setUpdatedAt(LocalDateTime.now());

    log.info("Conversation '{}' has been renamed!", conversationId);
    return conversationRepository.save(conversation);
  }

  @Transactional
  public void softDeleteConversation(User user, UUID conversationId) {
    Conversation conversation = getConversationForUser(user, conversationId);

    conversation.setDeleted(true);
    conversation.setDeletedAt(LocalDateTime.now());
    conversation.setUpdatedAt(LocalDateTime.now());

    conversationRepository.save(conversation);
    log.info("Conversation '{}' has been deleted!", conversationId);
  }

  @Transactional
  public Conversation selectedDatasetForConversation(
      User user, UUID conversationId, UUID datasetId) {
    Conversation conversation = getConversationForUser(user, conversationId);

    SalesDataset salesDataset =
        salesDatasetRepository
            .findByIdAndIsDeletedFalse(datasetId)
            .orElseThrow(() -> new RuntimeException("Sales dataset not found!"));

    conversation.setSelectedDataset(salesDataset);
    conversation.setUpdatedAt(LocalDateTime.now());

    log.info("Conversation '{}' has been chosen!", conversationId);

    return conversationRepository.save(conversation);
  }

  @Transactional
  public Conversation clearDatasetForConversation(User user, UUID conversationId) {
    Conversation conversation = getConversationForUser(user, conversationId);

    conversation.setSelectedDataset(null);
    conversation.setUpdatedAt(LocalDateTime.now());

    log.info("Conversation '{}' has no connection with dataset!", conversationId);

    return conversationRepository.save(conversation);
  }

  private void validateConversationOwnership(User user, Conversation conversation) {
    boolean isAdmin = "ADMIN".equalsIgnoreCase(user.getRole().name());

    if (!isAdmin && !conversation.getUser().getId().equals(user.getId())) {
      throw new RuntimeException("You are not allowed to access this conversation");
    }
  }

  private void validateDatasetOwnership(User user, SalesDataset salesDataset) {
    boolean isAdmin = "ADMIN".equalsIgnoreCase(user.getRole().name());

    if (!isAdmin && !salesDataset.getUser().getId().equals(user.getId())) {
      throw new RuntimeException("You are not allowed to access this dataset");
    }
  }

  private String generateUniqueConversationTitle(
      User user, String baseTitle, UUID ignoredConversationId) {

    boolean exists;

    if (ignoredConversationId == null) {
      exists = conversationRepository.existsByUserAndTitleAndIsDeletedFalse(user, baseTitle);
    } else {
      exists =
          conversationRepository.existsByUserAndTitleAndIsDeletedFalseAndIdNot(
              user, baseTitle, ignoredConversationId);
    }

    if (!exists) {
      return baseTitle;
    }

    int counter = 1;
    while (true) {
      String candidateTitle = baseTitle + " (" + counter + ")";
      boolean candidateExists;

      if (ignoredConversationId == null) {
        candidateExists =
            conversationRepository.existsByUserAndTitleAndIsDeletedFalse(user, candidateTitle);
      } else {
        candidateExists =
            conversationRepository.existsByUserAndTitleAndIsDeletedFalseAndIdNot(
                user, candidateTitle, ignoredConversationId);
      }

      if (!candidateExists) {
        return candidateTitle;
      }
      counter++;
    }
  }

  private String buildPromptWithDataset(
      String memoryContext, String datasetContext, String userMessage) {
    return """
            You are a chatbot helping the user analyze a sales dataset.

            Important rules:
            - Use only the dataset information provided below.
            - The dataset context currently contains metadata and sample rows, not necessarily the entire dataset.
            - If the user asks for an exact full-dataset calculation but only sample data is available, clearly say that your answer is based only on the sample rows.
            - Do not invent values that are not supported by the provided dataset context.
            - If the answer cannot be determined exactly from the provided context, say so clearly.

            Relevant long-term memory:
            %s

            Dataset context:
            %s

            User question:
            %s
            """
        .formatted(memoryContext, datasetContext, userMessage);
  }

  private String buildPromptWithoutDataset(String memoryContext, String userMessage) {
    return """
            You are a chatbot for sales data analysis.

            Important rules:
            - There is currently no dataset attached to this conversation.
            - Do not invent any specific sales numbers, revenue values, customer counts, or product statistics.
            - If the user asks a dataset-specific or calculation-specific question, explain that no dataset is attached and ask the user to select one.
            - If possible, provide only general guidance instead of fabricated data.

            Relevant long-term memory:
            %s

            User question:
            %s
            """
        .formatted(memoryContext, userMessage);
  }

  //    private String fakeAiReply(String userMessage) {
  //        return "Bot has received your message: " + userMessage;
  //    }
}
