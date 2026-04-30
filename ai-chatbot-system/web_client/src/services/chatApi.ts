import { CONVERSATIONS_URL } from "../components/helpers/endpoints";
import type { ChatMessage, ChatResponse, Conversation, CreateConversationRequest, SendMessageRequest } from "../components/helpers/types";
import axiosClient from "./axiosClient";

const chatApi = {

    createConversation: async (data: CreateConversationRequest): Promise<Conversation> => {
        const response = await 
            axiosClient.post(CONVERSATIONS_URL + "/create-conversation", data);
        return response.data;
    },

    getConversations: async (): Promise<Conversation[]> => {
        const response = await 
            axiosClient.get(CONVERSATIONS_URL + "/get-conversations");
        return response.data;
    },

    getMessages: async (conversationId: string): Promise<ChatMessage[]> => {
        const response = await 
            axiosClient.get(CONVERSATIONS_URL + `/${conversationId}/messages`);
        return response.data;
    },

    sendMessage: async (
        conversationId: string,
        data: SendMessageRequest
    ): Promise<ChatResponse> => {
        const response = await
            axiosClient.post(CONVERSATIONS_URL + `/${conversationId}/send-message`, data);
        return response.data;
    },

    renameConversation: async (
        conversationId: string,
        data: {title: string}
    ): Promise<Conversation> => {
        const response = await axiosClient.put(CONVERSATIONS_URL + `/${conversationId}`, data);
        return response.data;
    },

    deleteConversation: async (conversationId: string): Promise<void> => {
        await axiosClient.delete(CONVERSATIONS_URL + `/${conversationId}/delete`);
    }
}

export default chatApi;