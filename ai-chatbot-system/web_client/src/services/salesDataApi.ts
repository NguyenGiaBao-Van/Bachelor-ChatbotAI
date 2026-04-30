import { SALES_DATASETS_URL } from "../components/helpers/endpoints";
import axiosClient from "./axiosClient";

const salesDataApi = {
    getDatasets: async () => {
        const response = await axiosClient.get(SALES_DATASETS_URL + "/get-datasets");
        return response.data;
    },

    uploadDataset: async (
        file: File,
        name?: string,
        description?: string
    ) => {
        const formData = new FormData();
        formData.append("file", file);

        if (name?.trim()) {
            formData.append("name", name.trim());
        }

        if (description?.trim()) {
            formData.append("decription", description.trim());
        }

        const response = await axiosClient.post(
            SALES_DATASETS_URL + "/upload-dataset", 
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            }
        );
        return response.data;
    },

    updateDataset: async (
        datasetId: string,
        data: { name: string; description?: string }
    ) => {
        const response = await axiosClient.put(SALES_DATASETS_URL + `/${datasetId}/update-dataset`, data);
        return response.data;
    },

    getDatasetPreview: async (datasetId: string) => {
        const response = await axiosClient.get(SALES_DATASETS_URL + `/${datasetId}/preview`);
        return response.data;
    },

    deleteDataset: async (datasetId : string) => {
        await axiosClient.delete(SALES_DATASETS_URL + `${datasetId}/delete`);
    }
}

export default salesDataApi;