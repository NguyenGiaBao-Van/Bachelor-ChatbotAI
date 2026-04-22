import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react";
import chatApi from "../../../services/chatApi";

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
        onSuccess: (newConversation) => {
            queryClient.invalidateQueries({queryKey: ["conversation"]});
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
        }) => chatApi.sendMessage(conversationId, {message}),
        onSuccess: (_,variables) => {
            queryClient.invalidateQueries({
                queryKey:["messages", variables.conversationId],
            });
            queryClient.invalidateQueries({
                queryKey:["conversations"],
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

    createConversation: (title = "New Chat") => createConversation.mutate({ title }),

    sendMessage: (message: string) => {
        if (!selectedConversationId) return;
        sendMessage.mutate({
            conversationId: selectedConversationId,
            message,
        });
    },

    deleteConversation: (conversationId: string) => 
        deleteConversation.mutate(conversationId)
};
}

export default useChat;