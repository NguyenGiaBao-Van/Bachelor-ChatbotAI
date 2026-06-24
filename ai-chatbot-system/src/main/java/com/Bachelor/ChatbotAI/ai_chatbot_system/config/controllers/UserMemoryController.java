package com.Bachelor.ChatbotAI.ai_chatbot_system.config.controllers;

import com.Bachelor.ChatbotAI.ai_chatbot_system.config.securityServices.CurrentUserService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests.CreateUserMemoryRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses.UserMemoryResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services.UserMemoryService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user-memory")
@RequiredArgsConstructor
public class UserMemoryController {

  private final UserMemoryService userMemoryService;
  private final CurrentUserService currentUserService;

  @GetMapping("/get-memories")
  public List<UserMemoryResponse> getMemories() {
    User user = currentUserService.getCurrentUser();
    return userMemoryService.getMemories(user);
  }

  @PostMapping("/create-memory")
  public UserMemoryResponse createMemory(@RequestBody CreateUserMemoryRequest request) {
    User user = currentUserService.getCurrentUser();
    return userMemoryService.createMemory(user, request);
  }

  @DeleteMapping("/{memoryId}/delete-memory")
  public void deleteMemory(@PathVariable Long memoryId) {
    User user = currentUserService.getCurrentUser();
    userMemoryService.deleteMemory(user, memoryId);
  }
}
