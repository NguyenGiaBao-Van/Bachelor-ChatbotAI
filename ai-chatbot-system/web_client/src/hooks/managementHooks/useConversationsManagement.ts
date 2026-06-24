import { useQuery } from "@tanstack/react-query";
import conversationsManagementApi from "../../services/managementService/conversationsManagementApi";

const useConversationsManagement = () => {
  const conversationsQuery = useQuery({
    queryKey: ["conversations-management"],
    queryFn: conversationsManagementApi.getConversations,
  });

  return {
    conversations: conversationsQuery.data ?? [],
    loadingConversations: conversationsQuery.isLoading,
  };
};

export default useConversationsManagement;
