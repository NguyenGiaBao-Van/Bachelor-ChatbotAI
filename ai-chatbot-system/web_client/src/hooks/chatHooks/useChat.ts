import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import chatApi from "../../services/chatService/chatApi";
import type { ChatMessage, Conversation } from "../../helpers/types";
import { useAuth } from "../../auth/AuthContext";

const useChat = () => {
  const queryClient = useQueryClient();

  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);

  const { user } = useAuth();

  const conversationsKey = ["conversations", user?.username];

  const messagesKey = (conversationId: string | null) => [
    "messages",
    user?.username,
    conversationId,
  ];

  const getAllConversations = useQuery({
    queryKey: conversationsKey,
    queryFn: chatApi.getConversations,
    enabled: !!user,
  });

  const getMessages = useQuery({
    queryKey: messagesKey(selectedConversationId),
    queryFn: () => chatApi.getMessages(selectedConversationId as string),
    enabled: !!user && !!selectedConversationId,
  });

  const createConversation = useMutation({
    mutationFn: chatApi.createConversation,
    onSuccess: async (newConversation) => {
      queryClient.setQueryData<Conversation[]>(
        conversationsKey,
        (oldData: Conversation[] | undefined) => {
          if (!oldData) return [newConversation];
          return [newConversation, ...oldData];
        }
      );

      queryClient.setQueryData<ChatMessage[]>(messagesKey(newConversation.id), []);
      setSelectedConversationId(newConversation.id);
    },
  });

  const sendMessage = useMutation({
    mutationFn: ({ conversationId, message }: { conversationId: string; message: string }) =>
      chatApi.sendMessage(conversationId, { message }),
    onMutate: async ({ conversationId, message }) => {
      await queryClient.cancelQueries({
        //avoid conflicts if there are other requests.
        queryKey: messagesKey(conversationId),
      });
      const previousMessages =
        queryClient.getQueryData<ChatMessage[]>(messagesKey(conversationId)) ?? [];

      const optimisticUserMessage: ChatMessage = {
        //temporary user message
        id: `temporary-user-${Date.now()}`, //temporary id
        senderType: "USER",
        content: message,
        messageOrder: previousMessages.length + 1,
        createdAt: new Date().toISOString(),
        isThinking: false,
        isOptimistic: true,
      };

      const thinkingBotMessage: ChatMessage = {
        //bot-thinking
        id: `temporary-bot-${Date.now()}`, //temporary id
        senderType: "BOT",
        content: "",
        messageOrder: previousMessages.length + 2,
        createdAt: new Date().toISOString(),
        isThinking: true as boolean,
        isOptimistic: true,
      };

      //message appears without waiting for the backend
      queryClient.setQueryData<ChatMessage[]>(messagesKey(conversationId), [
        ...previousMessages,
        optimisticUserMessage,
        thinkingBotMessage,
      ]);
      return { previousMessages };
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        //refetch and display the official message
        queryKey: messagesKey(variables.conversationId),
      });
      queryClient.invalidateQueries({
        queryKey: conversationsKey,
      });
    },
    onError: (_error, variables, context) => {
      if (context?.previousMessages) {
        queryClient.setQueryData<ChatMessage[]>(
          messagesKey(variables.conversationId),
          context.previousMessages
        );
      }
    },
  });

  const renameConversation = useMutation({
    mutationFn: ({ conversationId, title }: { conversationId: string; title: string }) =>
      chatApi.renameConversation(conversationId, { title }),
    onSuccess: (updatedConversation) => {
      queryClient.setQueryData<Conversation[]>(conversationsKey, (oldData = []) =>
        oldData.map((item) => (item.id === updatedConversation.id ? updatedConversation : item))
      );
    },
  });

  const deleteConversation = useMutation({
    mutationFn: chatApi.deleteConversation,
    onSuccess: (_, deletedConversationId) => {
      queryClient.setQueryData<Conversation[]>(conversationsKey, (oldData = []) =>
        oldData.filter((item) => item.id !== deletedConversationId)
      );

      queryClient.removeQueries({
        queryKey: messagesKey(deletedConversationId),
      });

      if (selectedConversationId === deletedConversationId) {
        setSelectedConversationId(null);
      }
    },
  });

  const selectedDatasetForConversation = useMutation({
    mutationFn: ({ conversationId, datasetId }: { conversationId: string; datasetId: string }) =>
      chatApi.selectedDatasetForConversation(conversationId, datasetId),
    onSuccess: (updatedConversation) => {
      queryClient.setQueryData<Conversation[]>(conversationsKey, (oldData = []) =>
        oldData.map((item) => (item.id === updatedConversation.id ? updatedConversation : item))
      );

      queryClient.invalidateQueries({ queryKey: conversationsKey });
    },
  });

  const clearDatasetForConversation = useMutation({
    mutationFn: (conversationId: string) => chatApi.clearDatasetForConversation(conversationId),
    onSuccess: (updatedConversation) => {
      queryClient.setQueryData<Conversation[]>(conversationsKey, (oldData = []) =>
        oldData.map((item) => (item.id === updatedConversation.id ? updatedConversation : item))
      );

      queryClient.invalidateQueries({ queryKey: conversationsKey });
    },
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedConversationId(null);
  }, [user?.username]);

  useEffect(() => {
    const conversations = getAllConversations.data ?? [];

    if (!conversations.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedConversationId(null);
      return;
    }

    const stillExists = conversations.some((item) => item.id === selectedConversationId);

    if (!stillExists) {
      setSelectedConversationId(conversations[0].id);
    }
  }, [getAllConversations.data, selectedConversationId]);

  const selectedConversation =
    getAllConversations.data?.find((item) => item.id === selectedConversationId) || null;

  return {
    conversations: getAllConversations.data ?? [],
    messages: selectedConversationId ? (getMessages.data ?? []) : [],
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

    renameConversation: (conversationId: string, newTitle: string) =>
      renameConversation.mutate({ conversationId, title: newTitle }),

    deleteConversation: (conversationId: string) => deleteConversation.mutate(conversationId),

    selectedDatasetForConversation: (conversationId: string, datasetId: string) =>
      selectedDatasetForConversation.mutateAsync({ conversationId, datasetId }),

    clearDatasetForConversation: (conversationId: string) =>
      clearDatasetForConversation.mutateAsync(conversationId),
  };
};

export default useChat;
