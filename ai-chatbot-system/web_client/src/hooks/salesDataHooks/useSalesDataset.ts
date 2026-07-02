import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import salesDataApi from "../../services/salesDataService/salesDataApi";

const useSalesDataset = () => {
  const queryClient = useQueryClient();

  const getDatasets = useQuery({
    queryKey: ["sales-datasets"],
    queryFn: salesDataApi.getDatasets,
  });

  const uploadDataset = useMutation({
    mutationFn: ({
      file,
      name,
      description,
    }: {
      file: File;
      name?: string;
      description?: string;
    }) => salesDataApi.uploadDataset(file, name, description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales-datasets"] });
    },
  });

  const updateDataset = useMutation({
    mutationFn: ({
      datasetId,
      data,
    }: {
      datasetId: string;
      data: { name: string; description?: string };
    }) => salesDataApi.updateDataset(datasetId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales-datasets"] });
    },
  });

  const getDatasetPreview = useMutation({
    mutationFn: (datasetId: string) => salesDataApi.getDatasetPreview(datasetId),
  });

  const deleteDataset = useMutation({
    mutationFn: (datasetId: string) => salesDataApi.deleteDataset(datasetId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales-datasets"] });
    },
  });

  return {
    datasets: getDatasets.data ?? [],

    loading: getDatasets.isLoading,

    uploadDataset: (file: File, name?: string, description?: string) =>
      uploadDataset.mutateAsync({ file, name, description }),

    updateDataset: (datasetId: string, data: { name: string; description?: string }) =>
      updateDataset.mutateAsync({ datasetId, data }),

    previewDataset: (datasetId: string) => getDatasetPreview.mutateAsync(datasetId),

    deleteDataset: (datasetId: string) => deleteDataset.mutateAsync(datasetId),

    uploading: uploadDataset.isPending,

    updating: updateDataset.isPending,

    previewingDataset: getDatasetPreview.isPending,

    deleting: deleteDataset.isPending,
  };
};

export default useSalesDataset;
