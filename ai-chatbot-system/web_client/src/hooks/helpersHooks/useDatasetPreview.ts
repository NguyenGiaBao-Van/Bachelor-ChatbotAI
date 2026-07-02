import { useState } from "react";
import { message } from "antd";
import salesDataApi from "../../services/salesDataService/salesDataApi";
import type { DatasetPreviewResponse, SalesDataset } from "../../helpers/types";

const useDatasetPreview = () => {
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewData, setPreviewData] = useState<DatasetPreviewResponse | null>(null);
  const [previewDatasetName, setPreviewDatasetName] = useState("");

  const handleOpenPreviewModal = async (dataset: SalesDataset) => {
    try {
      setPreviewLoading(true);
      setPreviewDatasetName(dataset.name);
      setPreviewData(null);
      setIsPreviewModalOpen(true);

      const data = await salesDataApi.getDatasetPreview(dataset.id);
      setPreviewData(data);
    } catch {
      message.error("Failed to load dataset preview");
      setIsPreviewModalOpen(false);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleClosePreviewModal = () => {
    setIsPreviewModalOpen(false);
    setPreviewData(null);
    setPreviewDatasetName("");
  };

  return {
    isPreviewModalOpen,
    previewLoading,
    previewData,
    previewDatasetName,
    handleOpenPreviewModal,
    handleClosePreviewModal,
  };
};

export default useDatasetPreview;
