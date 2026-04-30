package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.ChatResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.ChatMessage;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.Conversation;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.SalesDataset;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.enums.SenderType;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.ChatMessageRepository;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.ConversationRepository;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.SalesDatasetRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatService {
    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final SalesDatasetRepository salesDatasetRepository;

    private final LlmChatService llmChatService;

    public Conversation createConversation(User user, String title) {

        String normalizedTitle = (title == null || title.isBlank()) ? "New Chat" : title.trim();
        String finalTitle = generateUniqueConversationTitle(user, normalizedTitle, null);
        Conversation conversation = Conversation.builder()
                .user(user)
                .title(finalTitle)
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

        String botAnswer = llmChatService.ask(userMessage);

        ChatMessage botMsg = ChatMessage.builder()
                .conversation(conversation)
                .senderType(SenderType.BOT)
                .content(botAnswer)
                .messageOrder(nextOrder + 1)
                .build();
        chatMessageRepository.save(botMsg);

        conversation.setUpdatedAt(LocalDateTime.now());
        conversationRepository.save(conversation);

        log.info("New message has sent!");
        return new ChatResponse(conversation.getId(), botAnswer);
    }

    @Transactional
    public Conversation renameConversation(User user, UUID conversationId, String newTitle) {
        Conversation conversation = conversationRepository.findByIdAndIsDeletedFalse(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found!"));

        if(!conversation.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not allowed to rename this conversation!");
        }

        String normalizedTitle = (newTitle == null || newTitle.isBlank())
                ? "New Chat"
                : newTitle.trim();

        String finalTitle = generateUniqueConversationTitle(user, normalizedTitle, conversationId);

        conversation.setTitle(finalTitle);
        conversation.setUpdatedAt(LocalDateTime.now());

        log.info("Conversation '{}' has been renamed!", conversationId);
        return conversationRepository.save(conversation);

    }

    @Transactional
    public void softDeleteConversation(UUID conversationId) {
        Conversation conversation = conversationRepository.findByIdAndIsDeletedFalse(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));

        conversation.setDeleted(true);
        conversation.setDeletedAt(LocalDateTime.now());

        conversationRepository.save(conversation);
        log.info("Conversation '{}' has been deleted!", conversationId);
    }

    @Transactional
    public Conversation selectedDatasetForConversation(User user, UUID conversationId, UUID datasetId) {
        Conversation conversation = conversationRepository.findByIdAndIsDeletedFalse(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found!"));

        if (!conversation.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not allowed to access this conversation!");
        }

        SalesDataset salesDataset = salesDatasetRepository.findByIdAndIsDeletedFalse(datasetId)
                .orElseThrow(() -> new RuntimeException("Sales dataset not found!"));

        boolean isAdmin = "ADMIN".equalsIgnoreCase(user.getRole().name());
        if (!isAdmin &&!salesDataset.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not allowed to access this conversation!");
        }

        conversation.setSelectedDataset(salesDataset);
        conversation.setUpdatedAt(LocalDateTime.now());

        log.info("Conversation '{}' has been chosen!", conversationId);

        return conversationRepository.save(conversation);
    }

    @Transactional
    public Conversation clearDatasetForConversation(User user, UUID conversationId) {
        Conversation conversation = conversationRepository.findByIdAndIsDeletedFalse(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found!"));

        if (!conversation.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You are not allowed to access this conversation!");
        }

        conversation.setSelectedDataset(null);
        conversation.setUpdatedAt(LocalDateTime.now());

        log.info("Conversation '{}' has no connection with dataset!", conversationId);

        return conversationRepository.save(conversation);
    }

    private String generateUniqueConversationTitle(User user, String baseTitle, UUID ignoredConversationId) {

        boolean exists;

        if(ignoredConversationId == null) {
            exists = conversationRepository.existsByUserAndTitleAndIsDeletedFalse(user, baseTitle);
        } else {
            exists = conversationRepository.existsByUserAndTitleAndIsDeletedFalseAndIdNot(
                    user,
                    baseTitle,
                    ignoredConversationId
            );
        }

        if(!exists) {
            return baseTitle;
        }

        int counter = 1;
        while (true) {
            String candidateTitle = baseTitle + " (" + counter + ")";
            boolean candidateExists;

            if(ignoredConversationId == null) {
                candidateExists = conversationRepository.existsByUserAndTitleAndIsDeletedFalse(
                        user,
                        candidateTitle
                );
            } else {
                candidateExists = conversationRepository.existsByUserAndTitleAndIsDeletedFalseAndIdNot(
                        user,
                        candidateTitle,
                        ignoredConversationId
                );
            }

            if (!candidateExists) {
                return candidateTitle;
            }
            counter++;
        }
    }


    //    private String fakeAiReply(String userMessage) {
//        return "Bot has received your message: " + userMessage;
//    }
}
