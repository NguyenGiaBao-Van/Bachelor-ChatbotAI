package com.Bachelor.ChatbotAI.ai_chatbot_system.domain.services;

import com.Bachelor.ChatbotAI.ai_chatbot_system.domain.entity.SalesDataset;
import java.io.BufferedReader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Iterator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.apache.poi.ss.usermodel.*;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class DatasetContextService {

  private static final int MAX_ROWS_FOR_CHAT = 200;
  private static final int MAX_CHARS_FOR_CHAT = 30000;

  public String buildDatasetContext(SalesDataset salesDataset) throws IOException {
    Path filePath = Path.of(salesDataset.getFilePath());

    String content;

    if ("csv".equalsIgnoreCase(salesDataset.getFileType())) {
      content = readCsvForChat(filePath, MAX_ROWS_FOR_CHAT);
    } else if ("xlsx".equalsIgnoreCase(salesDataset.getFileType())) {
      content = readXlsxForChat(filePath, MAX_ROWS_FOR_CHAT);
    } else {
      return "";
    }

    if (content.length() > MAX_CHARS_FOR_CHAT) {
      content = content.substring(0, MAX_CHARS_FOR_CHAT);
    }

    return """
                Dataset name: %s
                Dataset type: %s
                The following content contains up to %d rows from the dataset.
                If the available dataset content is partial, answer based only on the available rows and say so clearly.

                Dataset content:
                %s
                """
        .formatted(salesDataset.getName(), salesDataset.getFileType(), MAX_ROWS_FOR_CHAT, content);
  }

  private String readCsvForChat(Path filePath, int maxRows) throws IOException {
    StringBuilder result = new StringBuilder();

    try (BufferedReader reader = Files.newBufferedReader(filePath);
        CSVParser csvParser = CSVFormat.DEFAULT.parse(reader)) {
      Iterator<CSVRecord> iterator = csvParser.iterator();

      int rowIndex = 0;
      while (iterator.hasNext() && rowIndex < maxRows + 1) {
        CSVRecord record = iterator.next();

        result.append("Row ").append(rowIndex).append(": ");

        for (int i = 0; i < record.size(); i++) {
          result.append(record.get(i));
          if (i < record.size() - 1) {
            result.append(" | ");
          }
        }

        result.append("\n");
        rowIndex++;
      }
    }

    return result.toString();
  }

  private String readXlsxForChat(Path filePath, int maxRows) throws IOException {
    StringBuilder result = new StringBuilder();

    try (Workbook workbook = WorkbookFactory.create(filePath.toFile())) {
      Sheet sheet = workbook.getSheetAt(0);

      int lastRow = Math.min(sheet.getLastRowNum(), maxRows);

      for (int rowIndex = 0; rowIndex <= lastRow; rowIndex++) {
        Row row = sheet.getRow(rowIndex);
        if (row == null) continue;

        result.append("Row ").append(rowIndex).append(": ");

        int lastCell = row.getLastCellNum();
        for (int cellIndex = 0; cellIndex < lastCell; cellIndex++) {
          Cell cell = row.getCell(cellIndex, Row.MissingCellPolicy.CREATE_NULL_AS_BLANK);
          result.append(getCellValueAsString(cell));

          if (cellIndex < lastCell - 1) {
            result.append(" | ");
          }
        }

        result.append("\n");
      }
    }

    return result.toString();
  }

  private String getCellValueAsString(Cell cell) {
    return switch (cell.getCellType()) {
      case STRING -> cell.getStringCellValue();
      case NUMERIC ->
          DateUtil.isCellDateFormatted(cell)
              ? cell.getLocalDateTimeCellValue().toString()
              : String.valueOf(cell.getNumericCellValue());
      case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
      case FORMULA -> {
        try {
          yield cell.getStringCellValue();
        } catch (Exception e) {
          try {
            yield String.valueOf(cell.getNumericCellValue());
          } catch (Exception ex) {
            yield "";
          }
        }
      }
      case BLANK -> "";
      default -> "";
    };
  }
}
