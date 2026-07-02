import { ADMIN_USERS_URL } from "../../helpers/endpoints";
import type {
  CreateUserMemoryByAdminRequest,
  UpdateUserMemoryByAdminRequest,
  UserMemoryManagementResponse,
} from "../../helpers/types";
import axiosClient from "../axiosClient";

const userMemoryAdminApi = {
  getUserMemories: async (): Promise<UserMemoryManagementResponse[]> => {
    const response = await axiosClient.get(ADMIN_USERS_URL + `/get-user-memories`);
    return response.data;
  },

  createUserMemory: async (
    data: CreateUserMemoryByAdminRequest
  ): Promise<UserMemoryManagementResponse> => {
    const response = await axiosClient.post(ADMIN_USERS_URL + `/create-user-memories`, data);
    return response.data;
  },

  updateUserMemory: async (
    memoryId: number,
    data: UpdateUserMemoryByAdminRequest
  ): Promise<UserMemoryManagementResponse> => {
    const response = await axiosClient.put(
      ADMIN_USERS_URL + `/user-memories/${memoryId}/update-memory`,
      data
    );
    return response.data;
  },

  deleteUserMemory: async (memoryId: number): Promise<void> => {
    await axiosClient.delete(ADMIN_USERS_URL + `/user-memories/${memoryId}/delete-memory`);
  },
};

export default userMemoryAdminApi;
