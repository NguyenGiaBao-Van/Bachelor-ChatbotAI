package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services;

import java.util.ArrayList;
import java.util.List;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class MemoryExtractionService {

  public List<String> extractMemories(String message) {
    List<String> memories = new ArrayList<>();

    if (message == null || message.isBlank()) {
      return memories;
    }

    String normalized = message.trim().toLowerCase();

    extractLanguagePreferences(normalized, memories);
    extractResponseStylePreferences(normalized, memories);
    extractInterestPreferences(normalized, memories);
    extractDatasetAnalysisPreferences(normalized, memories);

    return memories;
  }

  private void extractLanguagePreferences(String normalized, List<String> memories) {

    // English
    if (containsAny(normalized, "answer in english", "reply in english", "respond in english")) {
      memories.add("The user prefers English responses.");
    }

    // German
    if (containsAny(
        normalized,
        "answer in german",
        "reply in german",
        "respond in german",
        "auf deutsch antworten",
        "bitte auf deutsch")) {
      memories.add("The user prefers German responses.");
    }
  }

  private void extractResponseStylePreferences(String normalized, List<String> memories) {
    if (containsAny(normalized, "keep it short", "answer briefly", "be concise", "short answer")) {
      memories.add("The user prefers concise answers.");
    }

    if (containsAny(normalized, "explain in detail", "detailed explanation", "be more detailed")) {
      memories.add("The user prefers detailed explanations.");
    }

    if (containsAny(normalized, "bullet points", "use bullet points")) {
      memories.add("The user prefers bullet-point answers.");
    }

    if (containsAny(normalized, "step by step", "explain step by step")) {
      memories.add("The user prefers step-by-step explanations.");
    }
  }

  private void extractInterestPreferences(String normalized, List<String> memories) {
    if (containsAny(
        normalized, "interested in revenue", "mainly care about revenue", "focus on revenue")) {
      memories.add("The user is interested in revenue analysis.");
    }

    if (containsAny(
        normalized,
        "interested in customer analysis",
        "focus on customers",
        "mainly care about customers")) {
      memories.add("The user is interested in customer analysis.");
    }

    if (containsAny(
        normalized,
        "interested in product analysis",
        "focus on products",
        "mainly care about products")) {
      memories.add("The user is interested in product analysis.");
    }

    if (containsAny(
        normalized,
        "interested in trends over time",
        "focus on monthly trends",
        "time-series analysis")) {
      memories.add("The user is interested in time-based sales trends.");
    }
  }

  private void extractDatasetAnalysisPreferences(String normalized, List<String> memories) {
    // Custom Purchase History
    if (containsAny(normalized, "order analysis", "analyze orders", "focus on orders")) {
      memories.add("The user is interested in order-level sales analysis.");
    }

    if (containsAny(
        normalized, "purchase history", "focus on purchase history", "analyze purchase history")) {
      memories.add("The user is interested in purchase history analysis.");
    }

    if (containsAny(
        normalized, "top products", "best-selling products", "focus on products sold")) {
      memories.add("The user is interested in top-selling product analysis.");
    }

    if (containsAny(normalized, "top customers", "high-value customers", "repeat customers")) {
      memories.add("The user is interested in high-value customer analysis.");
    }

    if (containsAny(
        normalized,
        "payment analysis",
        "shipping analysis",
        "focus on payment",
        "focus on shipping")) {
      memories.add("The user is interested in shipping and payment analysis.");
    }

    if (containsAny(normalized, "repeat purchase", "repeat customers", "returning customers")) {
      memories.add("The user is interested in repeat purchase behavior.");
    }
  }

  private boolean containsAny(String normalized, String... keywords) {
    for (String keyword : keywords) {
      if (normalized.contains(keyword.toLowerCase())) {
        return true;
      }
    }
    return false;
  }
}
