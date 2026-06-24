import { ADMIN_USERS_URL } from "../../helpers/endpoints";
import type { ConversationsManagementResponse } from "../../helpers/types";
import axiosClient from "../axiosClient";

const conversationsManagementApi = {
  getConversations: async (): Promise<ConversationsManagementResponse[]> => {
    const response = await axiosClient.get(ADMIN_USERS_URL + `/get-conversations`);
    return response.data;
  },
};

export default conversationsManagementApi;
