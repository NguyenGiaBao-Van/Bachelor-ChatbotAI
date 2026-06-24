import { ADMIN_USERS_URL } from "../../helpers/endpoints";
import type { UsersManagementResponse, CreateUserRequest } from "../../helpers/types";
import axiosClient from "../axiosClient";

const usersManagementApi = {
  getUsers: async (): Promise<UsersManagementResponse[]> => {
    const response = await axiosClient.get(ADMIN_USERS_URL + `/get-users`);
    return response.data;
  },

  createUser: async (data: CreateUserRequest): Promise<UsersManagementResponse> => {
    const response = await axiosClient.post(ADMIN_USERS_URL + `/create-users`, data);
    return response.data;
  },

  updateUserActive: async (
    userId: string,
    data: { active: boolean }
  ): Promise<UsersManagementResponse> => {
    const response = await axiosClient.put(
      ADMIN_USERS_URL + `/${userId}/change-active-status`,
      data
    );
    return response.data;
  },
};

export default usersManagementApi;
