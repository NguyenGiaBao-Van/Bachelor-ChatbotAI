package com.Bachelor.ChatbotAI.ai_chatbot_system.config.securityServices;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CurrentUserService {

  private final AuthService authService;

  public User getCurrentUser() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

    if (authentication == null || authentication.getName() == null) {
      throw new RuntimeException("No authenticated user found");
    }

    String username = authentication.getName();
    return authService.findByUsername(username);
  }

  public void requireAdmin() {
    User user = getCurrentUser();

    if (!user.getRole().name().equalsIgnoreCase("ADMIN")) {
      throw new RuntimeException("Admin access required");
    }
  }
}
