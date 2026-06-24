package com.Bachelor.ChatbotAI.ai_chatbot_system.config.controllers;

import com.Bachelor.ChatbotAI.ai_chatbot_system.config.securityServices.CurrentUserService;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.requests.UpdateSalesDatasetRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses.DatasetPreviewResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.responses.SalesDatasetResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services.SalesDatasetService;
import java.io.IOException;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/sales-datasets")
@RequiredArgsConstructor
public class SalesDatasetController {

  private final SalesDatasetService salesDatasetService;
  private final CurrentUserService currentUserService;

  @GetMapping("/get-datasets")
  public List<SalesDatasetResponse> getDatasets() {
    User user = currentUserService.getCurrentUser();
    return salesDatasetService.getDatasetForUser(user);
  }

  @PostMapping(value = "/upload-dataset", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public SalesDatasetResponse uploadDataset(
      @RequestParam("file") MultipartFile file,
      @RequestParam(value = "name", required = false) String name,
      @RequestParam(value = "description", required = false) String description)
      throws IOException {
    User user = currentUserService.getCurrentUser();
    return salesDatasetService.uploadDataSet(user, file, name, description);
  }

  @PutMapping("/{datasetId}/update-dataset")
  public SalesDatasetResponse updateDataset(
      @PathVariable UUID datasetId,
      @RequestBody UpdateSalesDatasetRequest updateSalesDatasetRequest) {
    User user = currentUserService.getCurrentUser();
    return salesDatasetService.updateDataset(user, datasetId, updateSalesDatasetRequest);
  }

  @GetMapping("/{datasetId}/preview")
  public DatasetPreviewResponse previewDataset(@PathVariable UUID datasetId) throws IOException {
    User user = currentUserService.getCurrentUser();
    return salesDatasetService.previewDataset(user, datasetId);
  }

  @DeleteMapping("/{datasetId}/delete")
  public void softDeleteDataset(@PathVariable UUID datasetId) {
    User user = currentUserService.getCurrentUser();
    salesDatasetService.softDeleteDataset(user, datasetId);
  }
}
