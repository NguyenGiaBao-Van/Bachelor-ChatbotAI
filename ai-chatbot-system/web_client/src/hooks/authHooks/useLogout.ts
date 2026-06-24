import { useNavigate } from "react-router-dom";
import type { UseLogoutReturn } from "../../helpers/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/AuthContext";

export function useLogout(): UseLogoutReturn {
  const queryClient = useQueryClient();

  const navigate = useNavigate();
  const { logoutSuccess } = useAuth();

  const logout = useMutation<void, Error>({
    mutationFn: async () => {
      logoutSuccess();
      queryClient.clear();
    },
    onSuccess: () => {
      navigate("/");
    },
    onError: () => {},
  });

  return {
    logout: logout.mutateAsync,
    isLoading: logout.isPending,
  };
}
