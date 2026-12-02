import { api } from "../api";
import type { ApiEnvelope, AuthResponse } from "../types";

export const registerUser = async (data: { email: string; password: string }) => {
  const res = await api.post<ApiEnvelope<{ id: number; email: string }>>(
    "/auth/register",
    data
  );
  return res.data;
};

/** Returns the envelope; caller reads .data { token, user } */
export const loginUser = async (data: { email: string; password: string }) => {
  const res = await api.post<ApiEnvelope<AuthResponse>>("/auth/login", data);
  return res.data; // { success, data: { token, user } }
};
