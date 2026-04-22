package com.Bachelor.ChatbotAI.ai_chatbot_system.config.controllers;

import com.Bachelor.ChatbotAI.ai_chatbot_system.config.securityServices.AuthService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.ChatResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.CreateConversationRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.SendMessageRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.Conversation;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services.ChatService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.ConversationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final AuthService authService;
    private final ConversationRepository conversationRepository;

    @PostMapping("/conversations/create-consersation")
    public Conversation createConversation(@RequestBody CreateConversationRequest createConversationRequest) {
        User user = authService.findByUsername("admin");
        return chatService.createConversation(user, createConversationRequest.getTitle());
    }

    @GetMapping("/conversations/get-conversations")
    public List<Conversation> getConversations() {
        User user = authService.findByUsername("admin");
        return chatService.getUserConversations(user);
    }

    @PostMapping("/conversations/{conversationId}/messages")
    public ChatResponse sendMessage(@PathVariable UUID conversationId,
                                    @RequestBody SendMessageRequest sendMessageRequest) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));

        return chatService.sendMessage(conversation, sendMessageRequest.getMessage());
    }

    @DeleteMapping("/conversations/{conversationId}")
    public void deleteConversation(@PathVariable UUID conversationId) {
        chatService.softDeleteConversation(conversationId);
    }

}
