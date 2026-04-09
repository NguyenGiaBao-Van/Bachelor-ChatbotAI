import { useNavigate } from "react-router-dom";
import type { UseLogoutReturn } from "../helpers/types";
import { logoutApi } from "../../services/authApi";
import { useMutation } from "@tanstack/react-query";

export function useLogout() : UseLogoutReturn {
    
    const navigate = useNavigate();

    const logout = useMutation<void, Error>({
        mutationFn: logoutApi,
        onSuccess: () => {
            navigate("/");
        },
        onError:() => {
        }
    });

    return {
        logout: logout.mutateAsync,
        isLoading: logout.isPending,
    }
}