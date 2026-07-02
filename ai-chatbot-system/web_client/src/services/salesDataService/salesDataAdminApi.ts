import axiosClient from "../axiosClient";
import type { SalesDataset } from "../../helpers/types";

const ADMIN_URL = "/api/admin";

const salesDatasetAdminApi = {
  getDatasets: async (): Promise<SalesDataset[]> => {
    const response = await axiosClient.get(`${ADMIN_URL}/get-datasets`);
    return response.data;
  },
};

export default salesDatasetAdminApi;
