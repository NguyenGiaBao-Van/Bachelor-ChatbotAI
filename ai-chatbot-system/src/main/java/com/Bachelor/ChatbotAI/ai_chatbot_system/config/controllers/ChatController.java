package com.Bachelor.ChatbotAI.ai_chatbot_system.config.controllers;

import com.Bachelor.ChatbotAI.ai_chatbot_system.config.securityServices.AuthService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.ChatResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.CreateConversationRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.RenameConversationRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.SendMessageRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.Conversation;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services.ChatService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.ConversationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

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

}
