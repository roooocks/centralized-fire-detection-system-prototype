import { apiClient } from "../http/apiClient";
import type { LoginRequest, LoginResponse, LogoutResponse, MeResponse } from "./auth.types";

export async function login(request: LoginRequest) {
  const response = await apiClient.post<LoginResponse>("/auth/login", request);
  return response.data;
}

export async function getMe() {
  const response = await apiClient.get<MeResponse>("/auth/me");
  return response.data;
}

export async function logout() {
  const response = await apiClient.post<LogoutResponse>("/auth/logout");
  return response.data;
}
