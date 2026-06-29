import axios from "axios";
import type { LoginResponse, MeResponse } from "../../../shared/types/auth";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1"
});

export interface LoginInput {
  email: string;
  password: string;
  tenantSlug?: string;
}

export async function login(payload: LoginInput): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>("/auth/login", payload);
  return response.data;
}

export async function fetchMe(accessToken: string): Promise<MeResponse> {
  const response = await apiClient.get<MeResponse>("/auth/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });
  return response.data;
}
