
import type { LoginRequest, LoginResponse, UseLoginReturn } from "../../helpers/types";
import { useNavigate } from "react-router-dom";
import { loginApi } from "../../../services/authApi";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "../../../auth/AuthContext";

export function useLogin(): UseLoginReturn {

    const navigate = useNavigate();
    const { loginSuccess } = useAuth();

    const login = useMutation<LoginResponse, Error, LoginRequest>({
        mutationFn: loginApi,
        onSuccess:(data) => {
            localStorage.setItem("username", data.username);
            localStorage.setItem("role", data.role);
            localStorage.setItem("token", data.token);

            loginSuccess({
                username: data.username,
                role: data.role,
                token: data.token,
            });

            navigate("/chat");

        },
        onError:() => {
        }
    })
    return {
        login: login.mutateAsync,
        isLoading: login.isPending,
        errorMessage: login.isError
        ? "Incorrect username or password"
        : null,
    };
}