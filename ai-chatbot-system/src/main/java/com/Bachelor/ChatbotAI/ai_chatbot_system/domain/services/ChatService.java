package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.ChatResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.ChatMessage;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.Conversation;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.enums.SenderType;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.ChatMessageRepository;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.ConversationRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ChatService {
    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository chatMessageRepository;

    public Conversation createConversation(User user, String title) {
        Conversation conversation = Conversation.builder()
                .user(user)
                .title((title == null || title.isBlank()) ? "New Chat" : title)
                .build();

        return conversationRepository.save(conversation);
    }

    public List<Conversation> getUserConversations(User user) {
        return conversationRepository.findByUserAndIsDeletedFalseOrderByUpdatedAtDesc(user);
    }

    public  List<ChatMessage> getChatMessages(Conversation conversation) {
        return chatMessageRepository.findByConversationOrderByMessageOrderAsc(conversation);
    }

    @Transactional
    public ChatResponse sendMessage(Conversation conversation, String userMessage) {
        int nextOrder = (int) chatMessageRepository.countByConversation(conversation) + 1;

        ChatMessage userMsg = ChatMessage.builder()
                .conversation(conversation)
                .senderType(SenderType.USER)
                .content(userMessage)
                .messageOrder(nextOrder)
                .build();
        chatMessageRepository.save(userMsg);

        String botAnswer = fakeAiReply(userMessage);

        ChatMessage botMsg = ChatMessage.builder()
                .conversation(conversation)
                .senderType(SenderType.BOT)
                .content(botAnswer)
                .messageOrder(nextOrder + 1)
                .build();
        chatMessageRepository.save(botMsg);

        conversation.setUpdatedAt(LocalDateTime.now());
        conversationRepository.save(conversation);

        return new ChatResponse(conversation.getId(), botAnswer);
    }

    @Transactional
    public void softDeleteConversation(UUID conversationId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));

        conversation.setDeleted(true);
        conversation.setDeletedAt(LocalDateTime.now());

        conversationRepository.save(conversation);
    }

    private String fakeAiReply(String userMessage) {
        return "Bot has received your message: " + userMessage;
    }
}
