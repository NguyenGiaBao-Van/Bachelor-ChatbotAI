import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react";
import chatApi from "../../../services/chatApi";
import type { ChatMessage, Conversation } from "../../helpers/types";

const useChat = () => {
    
    const queryClient = useQueryClient();

    const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);


    const getAllConversations = useQuery({
        queryKey: ["conversations"],
        queryFn: chatApi.getConversations,
    });

    const getMessages = useQuery({
        queryKey: ["messages", selectedConversationId],
        queryFn: () => chatApi.getMessages(selectedConversationId as string),
        enabled: !!selectedConversationId,
    });

    const createConversation = useMutation({
        mutationFn: chatApi.createConversation,
        onSuccess: async (newConversation) => {
            queryClient.setQueryData<Conversation[]>(
                ["conversations"], 
                (oldData: Conversation[] | undefined) => {
                    if(!oldData) return[newConversation];
                    return [newConversation, ...oldData];
                }
            );

            queryClient.setQueryData<ChatMessage[]>(["messages", newConversation.id], []);
            setSelectedConversationId(newConversation.id);
        },
    });

    const sendMessage = useMutation({
        mutationFn: ({
            conversationId,
            message,
        } : {
            conversationId : string;
            message: string;
        }) => chatApi.sendMessage(conversationId, { message }),
        onMutate: async ({ conversationId, message}) => {
            await queryClient.cancelQueries({ //avoid conflicts if there are other requests.
                queryKey: ["messages", conversationId],
            });
            const previousMessages = 
                queryClient.getQueryData<ChatMessage[]>(["messages", conversationId]) ?? [];

            const optimisticUserMessage: ChatMessage = { //temporary user message
                id: `temporary-user-${Date.now()}`, //temporary id
                senderType: "USER",
                content: message,
                messageOrder: previousMessages.length + 1,
                createdAt: new Date().toISOString(),
                isThinking: false,
                isOptimistic: true,
            };

            const thinkingBotMessage: ChatMessage = { //bot-thinking
                id: `temporary-bot-${Date.now()}`, //temporary id
                senderType: "BOT",
                content: "",
                messageOrder: previousMessages.length + 2,
                createdAt: new Date().toISOString(),
                isThinking: true as any,
                isOptimistic: true,
            };

            //message appears without waiting for the backend
            queryClient.setQueryData<ChatMessage[]>(
                ["messages", conversationId],
                [... previousMessages, optimisticUserMessage, thinkingBotMessage]
            );
            return { previousMessages };
        },
        onSuccess: (_,variables) => { 
            queryClient.invalidateQueries({ //refetch and display the official message
                queryKey:["messages", variables.conversationId],
            });
            queryClient.invalidateQueries({
                queryKey:["conversations"],
            });
        },
         onError: (_error, variables, context) => {
            if (context?.previousMessages) {
                queryClient.setQueryData<ChatMessage[]>(
                    ["messages", variables.conversationId],
                    context.previousMessages
                );
            }
        },
    });

    const renameConversation = useMutation({
        mutationFn: ({
            conversationId,
            title,
        }: {
            conversationId: string;
            title: string;
        }) => chatApi.renameConversation(conversationId, { title }),
        onSuccess: (updatedConversation) => {
            queryClient.setQueryData(['conversations'], (oldData: any) => {
                if (!oldData) return [updatedConversation];

                return oldData.map((item: any) =>
                    item.id === updatedConversation.id ? updatedConversation : item
                );
            });
        },
    });

    const deleteConversation = useMutation({
        mutationFn: chatApi.deleteConversation,
        onSuccess: (_, deletedConversationId) => {
            queryClient.invalidateQueries({ queryKey: ['conversations'] });

            if (selectedConversationId === deletedConversationId) {
                setSelectedConversationId(null);
            }
        },
    });

    const selectedDatasetForConversation = useMutation({
        mutationFn: ({
            conversationId,
            datasetId,
        }: {
            conversationId: string;
            datasetId: string;
        }) => chatApi.selectedDatasetForConversation(conversationId, datasetId),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ["conversations"] })
        },
    });

    const clearDatasetForConversation = useMutation({
        mutationFn: (conversationId: string) => 
            chatApi.clearDatasetForConversation(conversationId),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ["conversations"] });
        },
    });

    useEffect(() => {
        if(!selectedConversationId && getAllConversations.data?.length) {
            setSelectedConversationId(getAllConversations.data[0].id);
        }
    }, [getAllConversations.data, selectedConversationId])

    const selectedConversation =
        getAllConversations.data?.find((item) => item.id === selectedConversationId) || null;


    return {
        conversations: getAllConversations.data ?? [],
        messages: getMessages.data ?? [],
        selectedConversationId,
        selectedConversation,

        loadingConversations: getAllConversations.isLoading,
        loadingMessages: getMessages.isLoading,
        sendingMessage: sendMessage.isPending,

        setSelectedConversationId,

        createConversation: (title = "New Chat") => 
            createConversation.mutate({ title }),
        
        sendMessage: (message: string) => {
            if (!selectedConversationId) return;
            sendMessage.mutate({
            conversationId: selectedConversationId,
            message,
            });
        },

        renameConversation: (conversationId: string, newTitle: string) =>
            renameConversation.mutate({ conversationId, title: newTitle}),

        deleteConversation: (conversationId: string) => 
            deleteConversation.mutate(conversationId),

        selectedDatasetForConversation: (conversationId: string, datasetId: string) => 
            selectedDatasetForConversation.mutateAsync({conversationId, datasetId}),

        clearDatasetForConversation: (conversationId: string) =>
            clearDatasetForConversation.mutateAsync(conversationId),
        
    };
}

export default useChat;