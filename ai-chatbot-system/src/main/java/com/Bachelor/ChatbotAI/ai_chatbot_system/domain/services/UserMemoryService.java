package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services;

import com.Bachelor.ChatbotAI.ai_chatbot_system.config.securityServices.AuthService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests.CreateUserMemoryRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses.UserMemoryManagementResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses.UserMemoryResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.UserMemory;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.utils.EmbeddingJsonUtils;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.utils.EmbeddingSimilarityUtils;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.UserMemoryRepository;
import java.util.Comparator;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserMemoryService {

  private final UserMemoryRepository userMemoryRepository;
  private final EmbeddingService embeddingService;
  private final AuthService authService;

  @Transactional(readOnly = true)
  public List<UserMemoryResponse> getMemories(User user) {
    return userMemoryRepository.findByUserOrderByUpdatedAtDesc(user).stream()
        .map(this::mapToResponse)
        .toList();
  }

  @Transactional
  public UserMemoryResponse createMemory(
      User user, CreateUserMemoryRequest createUserMemoryRequest) {
    if (createUserMemoryRequest.getContent() == null
        || createUserMemoryRequest.getContent().isBlank()) {
      throw new RuntimeException("Memory content is required");
    }

    String content = createUserMemoryRequest.getContent().trim();
    List<Double> embedding = embeddingService.embed(content);

    UserMemory memory =
        UserMemory.builder()
            .user(user)
            .content(content)
            .embeddingJson(EmbeddingJsonUtils.toJson(embedding))
            .build();

    UserMemory savedMemory = userMemoryRepository.save(memory);
    log.info("New memory '{}' has been created!", content);
    return mapToResponse(savedMemory);
  }

  @Transactional
  public void deleteMemory(User user, Long memoryId) {
    UserMemory memory =
        userMemoryRepository
            .findById(memoryId)
            .orElseThrow(() -> new RuntimeException("Memory not found"));

    if (!memory.getUser().getId().equals(user.getId())) {
      throw new RuntimeException("You are not allowed to delete this memory");
    }

    userMemoryRepository.delete(memory);

    log.info("Memory '{}' has been deleted.", memoryId);
  }

  @Transactional(readOnly = true)
  public List<UserMemory> getTopRelevantMemories(User user, String query, int topK) {
    List<UserMemory> memories = userMemoryRepository.findByUserOrderByUpdatedAtDesc(user);

    if (memories.isEmpty()) {
      return List.of();
    }

    List<Double> queryEmbedding = embeddingService.embed(query);

    log.info("Get top relevant memories.");
    return memories.stream()
        .sorted(
            Comparator.comparingDouble(
                memory ->
                    -EmbeddingSimilarityUtils.cosineSimilarity(
                        queryEmbedding, EmbeddingJsonUtils.fromJson(memory.getEmbeddingJson()))))
        .limit(topK)
        .toList();
  }

  @Transactional(readOnly = true)
  public String buildRelevantMemoryContext(User user, String query, int topK) {
    List<UserMemory> relevantMemories = getTopRelevantMemories(user, query, topK);

    if (relevantMemories.isEmpty()) {
      return "";
    }

    StringBuilder builder = new StringBuilder();
    builder.append("Relevant long-term memory about the user:\n");

    for (UserMemory memory : relevantMemories) {
      builder.append("- ").append(memory.getContent()).append("\n");
    }

    log.info("Build top relevant memories.");
    return builder.toString();
  }

  @Transactional
  public void createMemoryIfNotExists(User user, String content) {
    if (content == null || content.isBlank()) {
      return;
    }

    String finalContent = content.trim();

    if (userMemoryRepository.existsByUserAndContent(user, finalContent)) {
      log.info("Memory already exists for user {}: {}", user.getUsername(), finalContent);
      return;
    }

    List<Double> embedding = embeddingService.embed(finalContent);

    UserMemory memory =
        UserMemory.builder()
            .user(user)
            .content(finalContent)
            .embeddingJson(EmbeddingJsonUtils.toJson(embedding))
            .build();

    log.info("New memory '{}' has been created if not exist!", finalContent);
    userMemoryRepository.save(memory);
  }

  @Transactional(readOnly = true)
  public List<UserMemoryManagementResponse> getAllMemoriesForAdmin() {
    return userMemoryRepository.findAllByOrderByUpdatedAtDesc().stream()
        .map(this::mapToManagementResponse)
        .toList();
  }

  @Transactional
  public UserMemoryResponse createMemoryByAdmin(String username, String content) {
    if (username == null || username.isBlank()) {
      throw new RuntimeException("Username is required");
    }

    if (content == null || content.isBlank()) {
      throw new RuntimeException("Memory content is required");
    }

    User user = authService.findByUsername(username.trim());

    String finalContent = content.trim();

    if (userMemoryRepository.existsByUserAndContent(user, finalContent)) {
      throw new RuntimeException("This memory already exists for the user");
    }

    List<Double> embedding = embeddingService.embed(finalContent);

    UserMemory memory =
        UserMemory.builder()
            .user(user)
            .content(finalContent)
            .embeddingJson(EmbeddingJsonUtils.toJson(embedding))
            .build();

    UserMemory savedMemory = userMemoryRepository.save(memory);
    log.info("New memory '{}' has been created if not exist by Admin!", finalContent);
    return mapToResponse(savedMemory);
  }

  @Transactional
  public UserMemoryResponse updateMemoryByAdmin(Long memoryId, String content) {
    if (content == null || content.isBlank()) {
      throw new RuntimeException("Memory content is required");
    }

    UserMemory memory =
        userMemoryRepository
            .findById(memoryId)
            .orElseThrow(() -> new RuntimeException("Memory not found"));

    String finalContent = content.trim();

    memory.setContent(finalContent);

    List<Double> embedding = embeddingService.embed(finalContent);
    memory.setEmbeddingJson(EmbeddingJsonUtils.toJson(embedding));

    UserMemory updatedMemory = userMemoryRepository.save(memory);
    log.info("The memory '{}' has been updated by Admin!", memoryId);
    return mapToResponse(updatedMemory);
  }

  @Transactional
  public void deleteMemoryByAdmin(Long memoryId) {
    UserMemory memory =
        userMemoryRepository
            .findById(memoryId)
            .orElseThrow(() -> new RuntimeException("Memory not found"));

    userMemoryRepository.delete(memory);
    log.info("The memory '{}' has been deleted by Admin!", memoryId);
  }

  private UserMemoryManagementResponse mapToManagementResponse(UserMemory memory) {
    return UserMemoryManagementResponse.builder()
        .id(memory.getId())
        .username(memory.getUser().getUsername())
        .content(memory.getContent())
        .createdAt(memory.getCreatedAt())
        .updatedAt(memory.getUpdatedAt())
        .build();
  }

  private UserMemoryResponse mapToResponse(UserMemory memory) {
    return UserMemoryResponse.builder().id(memory.getId()).content(memory.getContent()).build();
  }
}
