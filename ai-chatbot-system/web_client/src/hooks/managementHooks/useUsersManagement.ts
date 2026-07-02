import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import userManagementApi from "../../services/managementService/usersManagementApi";
import type { CreateUserRequest, UsersManagementResponse } from "../../helpers/types";
import usersManagementApi from "../../services/managementService/usersManagementApi";

const useUsersManagement = () => {
  const queryClient = useQueryClient();

  const usersManagement = useQuery({
    queryKey: ["users-management"],
    queryFn: usersManagementApi.getUsers,
  });

  const createUser = useMutation({
    mutationFn: (data: CreateUserRequest) => userManagementApi.createUser(data),
    onSuccess: (newUser) => {
      queryClient.setQueryData<UsersManagementResponse[]>(["users-management"], (oldData = []) =>
        [...oldData, newUser].sort((a, b) => Number(a.id) - Number(b.id))
      );
    },
  });

  const updateUserActive = useMutation({
    mutationFn: ({ userId, active }: { userId: string; active: boolean }) =>
      usersManagementApi.updateUserActive(userId, { active }),

    onSuccess: (updatedUser) => {
      queryClient.setQueryData<UsersManagementResponse[]>(["users-management"], (oldData = []) =>
        oldData.map((item) => (item.id === updatedUser.id ? updatedUser : item))
      );
    },
  });

  return {
    users: usersManagement.data ?? [],

    loadingUsers: usersManagement.isLoading,

    createUser: (data: CreateUserRequest) => createUser.mutateAsync(data),

    creatingUser: createUser.isPending,

    updateUserActive: (userId: string, active: boolean) =>
      updateUserActive.mutateAsync({ userId, active }),

    updatingUserActive: updateUserActive.isPending,
  };
};

export default useUsersManagement;
