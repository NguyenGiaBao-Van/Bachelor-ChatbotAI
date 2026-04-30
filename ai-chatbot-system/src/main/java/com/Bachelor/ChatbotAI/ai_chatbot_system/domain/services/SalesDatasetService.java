package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.DatasetPreviewResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.SalesDatasetResponse;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.dto.UpdateSalesDatasetRequest;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.SalesDataset;
import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.User;
import com.Bachelor.ChatbotAI.ai_chatbot_system.repository.SalesDatasetRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class SalesDatasetService {

    private final SalesDatasetRepository salesDatasetRepository;

    @Value("${app.upload.sales-data-dir}")
    private String salesDataUploadDir;

    public List<SalesDatasetResponse> getDatasetForUser(User user) {
        List<SalesDataset> datasets;

        if("ADMIN".equalsIgnoreCase((user.getRole().name()))) {
            datasets = salesDatasetRepository.findByIsDeletedFalseOrderByUpdatedAtDesc();
        } else {
            datasets= salesDatasetRepository.findByUserAndIsDeletedFalseOrderByUpdatedAtDesc(user);
        }
        return datasets.stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public SalesDatasetResponse uploadDataSet(
            User user,
            MultipartFile file,
            String name,
            String description
    ) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("File is empty!");
        }

        String originalFileName = file.getOriginalFilename();
        if (originalFileName == null || originalFileName.isBlank()) {
            throw new RuntimeException("Invalid file name");
        }

        String fileType = getFileExtension(originalFileName);
        if (!isSupportedFileType(fileType)) {
            throw new RuntimeException("Only CSV and XLSX files are supported!");
        }

        String finalDatasetName = (name == null || name.isBlank())
                ? removeFileExtension(originalFileName)
                : name.trim();

        Path uploadPath = Paths.get(salesDataUploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String storedFileName = UUID.randomUUID() + "_" + originalFileName;
        Path filePath = uploadPath.resolve(storedFileName);

        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        SalesDataset salesDataset = SalesDataset.builder()
                .user(user)
                .name(finalDatasetName)
                .originalFileName(originalFileName)
                .storedFileName(storedFileName)
                .filePath(filePath.toString())
                .fileType(fileType)
                .description(description)
                .isDeleted(false)
                .uploadedAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
        SalesDataset savedDataset = salesDatasetRepository.save(salesDataset);

        log.info("New Dataset '{}' has been uploaded", name);
        return mapToResponse(savedDataset);
    }

    @Transactional
    public SalesDatasetResponse updateDataset(
            User user,
            UUID datasetId,
            UpdateSalesDatasetRequest updateSalesDatasetRequest
    ) {
        SalesDataset salesDataset = salesDatasetRepository.findByIdAndIsDeletedFalse(datasetId)
                .orElseThrow(() -> new RuntimeException("Dataset not found!"));

        validateOwnership(user, salesDataset);

        if(updateSalesDatasetRequest.getName() != null && !updateSalesDatasetRequest.getName().isBlank()) {
            salesDataset.setName(updateSalesDatasetRequest.getName().trim());
        }

        salesDataset.setDescription(updateSalesDatasetRequest.getDescription());
        salesDataset.setUpdatedAt(LocalDateTime.now());

        SalesDataset updatedDataset = salesDatasetRepository.save(salesDataset);

        log.info("Dataset '{}' has been renamed!", datasetId);
        return mapToResponse(updatedDataset);
    }

    @Transactional(readOnly = true)
    public DatasetPreviewResponse previewDataset(User user, UUID datasetId) throws IOException {
        SalesDataset salesDataset = salesDatasetRepository.findByIdAndIsDeletedFalse(datasetId)
                .orElseThrow(() -> new RuntimeException("Dataset not found"));

        validateOwnership(user, salesDataset);

        String fileType = salesDataset.getFileType();
        Path filePath = Path.of(salesDataset.getFilePath());

        if("csv".equalsIgnoreCase(fileType)) {
            return previewCsv(filePath, 10);
        }

        if("xlsx".equalsIgnoreCase(fileType)) {
            return previewXlsx(filePath, 10);
        }
        throw new RuntimeException("Unsupported file type!");

    }

    @Transactional
    public void softDeleteDataset(User user, UUID datasetId) {
        SalesDataset salesDataset = salesDatasetRepository.findByIdAndIsDeletedFalse(datasetId)
                .orElseThrow(() -> new RuntimeException("Dataset not found!"));

        validateOwnership(user, salesDataset);

        salesDataset.setDeleted(true);
        salesDataset.setDeletedAt(LocalDateTime.now());
        salesDataset.setUpdatedAt(LocalDateTime.now());

        salesDatasetRepository.save(salesDataset);
        log.info("Dataset '{}' has been deleted!", datasetId);
    }

    private void validateOwnership(User user, SalesDataset salesDataset) {
        boolean isAdmin = "ADMIN".equalsIgnoreCase(user.getRole().name());

        if (!isAdmin && !salesDataset.getUser().getId().equals((user.getId()))) {
            throw new RuntimeException("You are not allow to access this dataset!");
        }
    }

    private boolean isSupportedFileType(String fileType) {
        return "csv".equalsIgnoreCase(fileType) || "xlsx".equalsIgnoreCase(fileType);
    }

    private String getFileExtension(String fileName) {
        int lastDotIndex = fileName.lastIndexOf(".");
        if (lastDotIndex == -1 || lastDotIndex == fileName.length() - 1) {
            return "";
        }
        return fileName.substring(lastDotIndex + 1).toLowerCase();
    }

    private String removeFileExtension(String fileName) {
        int lastDotIndex = fileName.lastIndexOf(".");
        if (lastDotIndex == -1) {
            return fileName;
        }
        return fileName.substring(0, lastDotIndex);
    }

    private SalesDatasetResponse mapToResponse(SalesDataset salesDataset) {
        return SalesDatasetResponse.builder()
                .id(salesDataset.getId())
                .name(salesDataset.getName())
                .originalFileName(salesDataset.getOriginalFileName())
                .storedFileName(salesDataset.getStoredFileName())
                .filePath(salesDataset.getFilePath())
                .fileType(salesDataset.getFileType())
                .description(salesDataset.getDescription())
                .ownerUsername(salesDataset.getUser().getUsername())
                .uploadedAt(salesDataset.getUploadedAt())
                .updatedAt(salesDataset.getUpdatedAt())
                .build();
    }

    private DatasetPreviewResponse previewCsv(Path filePath, int maxRows) throws IOException {
        List<String> headers = new ArrayList<>();
        List<List<String>> rows = new ArrayList<>();

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(new FileInputStream(filePath.toFile()), StandardCharsets.UTF_8)
        )) {
            String line;
            int lineIndex = 0;

            while ((line = reader.readLine()) != null) {
                String[] values = line.split(",", -1);

                List<String> row = new ArrayList<>();
                for (String value : values) {
                    row.add(value.trim());
                }

                if (lineIndex == 0) {
                    headers = row;
                } else {
                    rows.add(row);
                    if (rows.size() >= maxRows) {
                        break;
                    }
                }

                lineIndex++;
            }
        }
        return DatasetPreviewResponse.builder()
                .headers(headers)
                .rows(rows)
                .build();
    }

    private DatasetPreviewResponse previewXlsx(Path filePath, int maxRows) throws IOException {
        List<String> headers = new ArrayList<>();
        List<List<String>> rows = new ArrayList<>();

        try (FileInputStream fileInputStream = new FileInputStream(filePath.toFile());
             Workbook workbook = new XSSFWorkbook(fileInputStream)) {

            Sheet sheet = workbook.getSheetAt(0);
            DataFormatter formatter = new DataFormatter();

            int lastColumnCount = 0;
            boolean headerRead = false;

            for (Row excelRow : sheet) {
                List<String> rowValues = new ArrayList<>();

                int currentColumnCount = excelRow.getLastCellNum();
                if (currentColumnCount > lastColumnCount) {
                    lastColumnCount = currentColumnCount;
                }

                for (int i = 0; i < lastColumnCount; i++) {
                    Cell cell = excelRow.getCell(i, Row.MissingCellPolicy.CREATE_NULL_AS_BLANK);
                    rowValues.add(formatter.formatCellValue(cell));
                }

                if (!headerRead) {
                    headers = rowValues;
                    headerRead = true;
                } else {
                    rows.add(rowValues);
                    if (rows.size() >= maxRows) {
                        break;
                    }
                }
            }
        }

        return DatasetPreviewResponse.builder()
                .headers(headers)
                .rows(rows)
                .build();
    }

}
