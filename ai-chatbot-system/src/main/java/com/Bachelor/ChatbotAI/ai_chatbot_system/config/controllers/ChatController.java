package com.Bachelor.ChatbotAI.ai_chatbot_system.config.controllers;

import com.Bachelor.ChatbotAI.ai_chatbot_system.config.securityServices.AuthService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.*;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.Conversation;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services.ChatService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.ConversationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.awt.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final AuthService authService;
    private final ConversationRepository conversationRepository;

    @PostMapping("/conversations/create-conversation")
    public Conversation createConversation(@RequestBody CreateConversationRequest createConversationRequest) {
        User user = authService.findByUsername("admin");
        return chatService.createConversation(user, createConversationRequest.getTitle());
    }

    @GetMapping("/conversations/get-conversations")
    public List<Conversation> getConversations() {
        User user = authService.findByUsername("admin");
        return chatService.getUserConversations(user);
    }

    @GetMapping("/conversations/{conversationId}/messages")
    public List<?> getMessages(@PathVariable UUID conversationId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));
        return chatService.getChatMessages(conversation);
    }

    @PostMapping("/conversations/{conversationId}/send-message")
    public ChatResponse sendMessage(@PathVariable UUID conversationId,
                                    @RequestBody SendMessageRequest sendMessageRequest) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));

        return chatService.sendMessage(conversation, sendMessageRequest.getMessage());
    }

    @PutMapping("/conversations/{conversationId}")
    public Conversation renameConversation(@PathVariable UUID conversationId,
                                           @RequestBody RenameConversationRequest request) {
        User user = authService.findByUsername("admin");
        return chatService.renameConversation(user, conversationId, request.getTitle());
    }

    @DeleteMapping("/conversations/{conversationId}/delete")
    public void deleteConversation(@PathVariable UUID conversationId) {
        chatService.softDeleteConversation(conversationId);
    }

    @PutMapping("/conversations/{conversationId}/select-dataset/{datasetId}")
    public ConversationResponse selectedDatasetForConversation (
            @PathVariable UUID conversationId,
            @PathVariable UUID datasetId
    ) {
        User user = authService.findByUsername("admin");
        Conversation conversation = chatService.selectedDatasetForConversation(user, conversationId, datasetId);
        return mapToConversationResponse(conversation);
    }

    @DeleteMapping("/conversations/{conversationId}/clear-dataset")
    public ConversationResponse clearDatasetForConversation(@PathVariable UUID conversationId) {
        User user = authService.findByUsername("admin");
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
                                : null
                )
                .selectedDatasetName(
                        conversation.getSelectedDataset() != null
                                ? conversation.getSelectedDataset().getName()
                                : null
                )
                .build();
    }
}
