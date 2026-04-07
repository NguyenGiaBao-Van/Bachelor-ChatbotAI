import type { LoginRequest, LoginResponse } from "../components/type/types";
import axiosClient from "./axiosClient";

//Endpoint
const LOGIN_URL = "/api/auth/login"

export async function loginApi(values: LoginRequest): Promise<LoginResponse> {
  const res = await axiosClient.post<LoginResponse>(
    LOGIN_URL, 
    {
      username: values.username,
      password: values.password,
    },
    {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
  return res.data;
}

export async function logoutApi(): Promise<void> {
  localStorage.removeItem("username");
  localStorage.removeItem("role");
  localStorage.removeItem("token");
}