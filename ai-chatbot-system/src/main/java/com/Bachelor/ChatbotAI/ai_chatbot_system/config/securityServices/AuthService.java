package com.Bachelor.ChatbotAI.ai_chatbot_system.config.securityServices;

import com.Bachelor.ChatbotAI.ai_chatbot_system.config.loginDto.LoginRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    //login feature
    public User login(LoginRequest loginRequest) {
        User user = userRepository.findByUsername(loginRequest.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid username or password")); // security reasons
        if (!user.is_active()) {
            throw new RuntimeException("Account is not active.");
        }
        boolean matches = passwordEncoder.matches(loginRequest.getPassword(), user.getPassword());

        if (!matches) {
            throw new RuntimeException("Invalid username or password."); // security reasons
        }

        log.info("Login successful as '{}'.", user.getUsername());

        return user;
    }

    public User findByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
