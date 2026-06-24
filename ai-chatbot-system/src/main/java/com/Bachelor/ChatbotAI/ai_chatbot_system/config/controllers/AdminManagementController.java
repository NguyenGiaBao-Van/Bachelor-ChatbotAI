package com.Bachelor.ChatbotAI.ai_chatbot_system.config.controllers;

import com.Bachelor.ChatbotAI.ai_chatbot_system.config.securityServices.CurrentUserService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests.CreateUserMemoryByAdminRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests.CreateUserRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests.UpdateUserActiveRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests.UpdateUserMemoryByAdminRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses.*;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services.ConversationsManagementService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services.SalesDatasetService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services.UserMemoryService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services.UsersManagementService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminManagementController {

  private final UsersManagementService usersManagementService;
  private final ConversationsManagementService conversationsManagementService;
  private final SalesDatasetService salesDatasetService;

  private final CurrentUserService currentUserService;

  private final UserMemoryService userMemoryService;

  @GetMapping("/get-users")
  public List<UsersManagementResponse> getAllUsers() {
    currentUserService.requireAdmin();
    return usersManagementService.getAllUsers();
  }

  @PostMapping("/create-users")
  public UsersManagementResponse createUser(@RequestBody CreateUserRequest request) {
    currentUserService.requireAdmin();
    return usersManagementService.createUser(request);
  }

  @PutMapping("/{userId}/change-active-status")
  public UsersManagementResponse updateUserActive(
      @PathVariable Long userId, @RequestBody UpdateUserActiveRequest request) {
    currentUserService.requireAdmin();
    return usersManagementService.updateUserActive(userId, request);
  }

  @GetMapping("/get-conversations")
  public List<ConversationsManagementResponse> getAllConversations() {
    currentUserService.requireAdmin();
    return conversationsManagementService.getAllConversations();
  }

  @GetMapping("/get-datasets")
  public List<SalesDatasetResponse> getDatasets() {
    currentUserService.requireAdmin();
    return salesDatasetService.getAllDatasetForAdmin();
  }

  @GetMapping("/get-user-memories")
  public List<UserMemoryManagementResponse> getAllUserMemories() {
    currentUserService.requireAdmin();
    return userMemoryService.getAllMemoriesForAdmin();
  }

  @PostMapping("/create-user-memories")
  public UserMemoryResponse createUserMemoryByAdmin(
      @RequestBody CreateUserMemoryByAdminRequest request) {
    currentUserService.requireAdmin();
    return userMemoryService.createMemoryByAdmin(request.getUsername(), request.getContent());
  }

  @PutMapping("/user-memories/{memoryId}/update-memory")
  public UserMemoryResponse updateUserMemoryByAdmin(
      @PathVariable Long memoryId, @RequestBody UpdateUserMemoryByAdminRequest request) {
    currentUserService.requireAdmin();
    return userMemoryService.updateMemoryByAdmin(memoryId, request.getContent());
  }

  @DeleteMapping("/user-memories/{memoryId}/delete-memory")
  public void deleteUserMemoryByAdmin(@PathVariable Long memoryId) {
    currentUserService.requireAdmin();
    userMemoryService.deleteMemoryByAdmin(memoryId);
  }
}
