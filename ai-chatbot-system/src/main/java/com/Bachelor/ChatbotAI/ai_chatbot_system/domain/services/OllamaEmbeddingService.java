package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests.OllamaEmbeddingRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses.OllamaEmbeddingResponse;
import java.awt.*;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
public class OllamaEmbeddingService implements EmbeddingService {

  private final RestTemplate restTemplate = new RestTemplate();

  @Value("${ollama.embedding.url:http://localhost:11434/api/embeddings}")
  private String embeddingUrl;

  @Value("${ollama.embedding.model:nomic-embed-text}")
  private String embeddingModel;

  @Override
  public List<Double> embed(String text) {
    if (text == null || text.isBlank()) {
      throw new RuntimeException("Text for embedding must not be empty");
    }

    org.springframework.http.HttpHeaders headers = new HttpHeaders();
    headers.setContentType(MediaType.APPLICATION_JSON);

    OllamaEmbeddingRequest requestBody =
        OllamaEmbeddingRequest.builder().model(embeddingModel).prompt(text).build();

    HttpEntity<OllamaEmbeddingRequest> requestEntity = new HttpEntity<>(requestBody, headers);

    ResponseEntity<OllamaEmbeddingResponse> response =
        restTemplate.exchange(
            embeddingUrl, HttpMethod.POST, requestEntity, OllamaEmbeddingResponse.class);

    OllamaEmbeddingResponse body = response.getBody();

    if (body == null || body.getEmbedding() == null || body.getEmbedding().isEmpty()) {
      throw new RuntimeException("Failed to get embedding from Ollama");
    }

    return body.getEmbedding();
  }
}
