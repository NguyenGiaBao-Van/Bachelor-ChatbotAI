package com.Bachelor.ChatbotAI.ai_chatbot_system.config.controllers;

import com.Bachelor.ChatbotAI.ai_chatbot_system.config.securityServices.CurrentUserService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests.CreateConversationRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests.RenameConversationRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests.SendMessageRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses.ChatResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses.ConversationResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.Conversation;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services.ChatService;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

  private final ChatService chatService;
  private final CurrentUserService currentUserService;

  @PostMapping("/conversations/create-conversation")
  public ConversationResponse createConversation(
      @RequestBody CreateConversationRequest createConversationRequest) {
    User user = currentUserService.getCurrentUser();
    Conversation conversation =
        chatService.createConversation(user, createConversationRequest.getTitle());
    return mapToConversationResponse(conversation);
  }

  @GetMapping("/conversations/get-conversations")
  public List<ConversationResponse> getConversations() {
    User user = currentUserService.getCurrentUser();
    return chatService.getUserConversations(user).stream()
        .map(this::mapToConversationResponse)
        .toList();
  }

  @GetMapping("/conversations/{conversationId}/messages")
  public List<?> getMessages(@PathVariable UUID conversationId) {
    User user = currentUserService.getCurrentUser();
    Conversation conversation = chatService.getConversationForUser(user, conversationId);
    return chatService.getChatMessages(conversation);
  }

  @PostMapping("/conversations/{conversationId}/send-message")
  public ChatResponse sendMessage(
      @PathVariable UUID conversationId, @RequestBody SendMessageRequest sendMessageRequest) {
    User user = currentUserService.getCurrentUser();
    Conversation conversation = chatService.getConversationForUser(user, conversationId);

    return chatService.sendMessage(conversation, sendMessageRequest.getMessage());
  }

  @PutMapping("/conversations/{conversationId}")
  public ConversationResponse renameConversation(
      @PathVariable UUID conversationId, @RequestBody RenameConversationRequest request) {
    User user = currentUserService.getCurrentUser();
    Conversation conversation =
        chatService.renameConversation(user, conversationId, request.getTitle());
    return mapToConversationResponse(conversation);
  }

  @DeleteMapping("/conversations/{conversationId}/delete")
  public void deleteConversation(@PathVariable UUID conversationId) {
    User user = currentUserService.getCurrentUser();
    chatService.softDeleteConversation(user, conversationId);
  }

  @PutMapping("/conversations/{conversationId}/select-dataset/{datasetId}")
  public ConversationResponse selectedDatasetForConversation(
      @PathVariable UUID conversationId, @PathVariable UUID datasetId) {
    User user = currentUserService.getCurrentUser();
    Conversation conversation =
        chatService.selectedDatasetForConversation(user, conversationId, datasetId);
    return mapToConversationResponse(conversation);
  }

  @DeleteMapping("/conversations/{conversationId}/clear-dataset")
  public ConversationResponse clearDatasetForConversation(@PathVariable UUID conversationId) {
    User user = currentUserService.getCurrentUser();
    Conversation conversation = chatService.clearDatasetForConversation(user, conversationId);
    return mapToConversationResponse(conversation);
  }

  private ConversationResponse mapToConversationResponse(Conversation conversation) {
    return ConversationResponse.builder()
        .id(conversation.getId())
        .title(conversation.getTitle())
        .selectedDatasetId(
            conversation.getSelectedDataset() != null
                ? conversation.getSelectedDataset().getId()
                : null)
        .selectedDatasetName(
            conversation.getSelectedDataset() != null
                ? conversation.getSelectedDataset().getName()
                : null)
        .build();
  }
}
