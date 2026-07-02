import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import userMemoryAdminApi from "../../services/managementService/userMemoryAdminApi";
import type {
  CreateUserMemoryByAdminRequest,
  UpdateUserMemoryByAdminRequest,
} from "../../helpers/types";

const useUserMemoryAdmin = () => {
  const queryClient = useQueryClient();

  const getAllUserMemories = useQuery({
    queryKey: ["admin-user-memories"],
    queryFn: userMemoryAdminApi.getUserMemories,
  });

  const createUserMemory = useMutation({
    mutationFn: (data: CreateUserMemoryByAdminRequest) => userMemoryAdminApi.createUserMemory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-user-memories"] });
    },
  });

  const updateUserMemoryMutation = useMutation({
    mutationFn: ({ memoryId, data }: { memoryId: number; data: UpdateUserMemoryByAdminRequest }) =>
      userMemoryAdminApi.updateUserMemory(memoryId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-user-memories"] });
    },
  });

  const deleteUserMemoryMutation = useMutation({
    mutationFn: (memoryId: number) => userMemoryAdminApi.deleteUserMemory(memoryId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-user-memories"] });
    },
  });

  return {
    userMemories: getAllUserMemories.data ?? [],
    loadingUserMemories: getAllUserMemories.isLoading,

    createUserMemory: (data: CreateUserMemoryByAdminRequest) => createUserMemory.mutateAsync(data),
    creatingUserMemory: createUserMemory.isPending,

    updateUserMemory: (memoryId: number, data: UpdateUserMemoryByAdminRequest) =>
      updateUserMemoryMutation.mutateAsync({ memoryId, data }),
    updatingUserMemory: updateUserMemoryMutation.isPending,

    deleteUserMemory: (memoryId: number) => deleteUserMemoryMutation.mutateAsync(memoryId),
    deletingUserMemory: deleteUserMemoryMutation.isPending,
  };
};

export default useUserMemoryAdmin;
