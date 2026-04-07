package com.Bachelor.ChatbotAI.ai_chatbot_system.config.users;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.enums.Role;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class UserDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {

        if (!userRepository.existsByUsername("admin")) {
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ADMIN)
                    .is_active(true)
                    .build();
            userRepository.save(admin);
        }

        if (!userRepository.existsByUsername("test")) {
            User test = User.builder()
                    .username("test")
                    .password(passwordEncoder.encode("test123"))
                    .role(Role.USER)
                    .is_active(true)
                    .build();
            userRepository.save(test);
        }
    }
}