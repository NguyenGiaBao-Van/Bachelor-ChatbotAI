package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests.CreateUserRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests.UpdateUserActiveRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses.UsersManagementResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.enums.Role;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.UserRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class UsersManagementService {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;

  @Transactional(readOnly = true)
  public List<UsersManagementResponse> getAllUsers() {
    return userRepository.findAllByOrderByIdAsc().stream().map(this::mapToUserResponse).toList();
  }

  @Transactional
  public UsersManagementResponse createUser(CreateUserRequest createUserRequest) {
    if (createUserRequest.getUsername() == null || createUserRequest.getUsername().isBlank()) {
      throw new RuntimeException("Username is required");
    }

    if (createUserRequest.getPassword() == null || createUserRequest.getPassword().isBlank()) {
      throw new RuntimeException("Password is required");
    }

    if (userRepository.existsByUsername(createUserRequest.getUsername().trim())) {
      throw new RuntimeException("Username already exists");
    }

    Role role = Role.valueOf((createUserRequest.getRole().trim().toUpperCase()));

    User user =
        User.builder()
            .username(createUserRequest.getUsername().trim())
            .password(passwordEncoder.encode(createUserRequest.getPassword()))
            .role(role)
            .build();
    User savedUser = userRepository.save(user);

    log.info("User '{}' has been created!", createUserRequest.getUsername());
    return mapToUserResponse(savedUser);
  }

  @Transactional
  public UsersManagementResponse updateUserActive(
      Long userId, UpdateUserActiveRequest updateUserActiveRequest) {
    User user =
        userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));

    user.setActive(updateUserActiveRequest.isActive());

    User updatedUser = userRepository.save(user);

    log.info("User has been set into active or inactive '{}'", updateUserActiveRequest.isActive());
    return mapToUserResponse(updatedUser);
  }

  private UsersManagementResponse mapToUserResponse(User user) {
    return UsersManagementResponse.builder()
        .id(user.getId())
        .username(user.getUsername())
        .isActive(user.isActive())
        .role(user.getRole().name())
        .createdAt(user.getCreatedAt())
        .updatedAt(user.getUpdatedAt())
        .build();
  }
}
