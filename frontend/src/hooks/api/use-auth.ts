import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import { api } from "@/lib/api";
import { clearTokens, setTokens } from "@/lib/auth";
import type { User } from "@/types/domain";

type TokenResponse = {
  access_token: string;
  refresh_token: string;
  token_type: string;
};

type MessageResponse = {
  message: string;
};

export function useMe(enabled = true) {
  return useQuery({
    queryKey: ["me"],
    queryFn: async () => (await api.get<User>("/auth/me")).data,
    enabled,
    retry: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { email: string; password: string }) =>
      (await api.post<TokenResponse>("/auth/login", payload)).data,
    onSuccess: (data) => {
      setTokens(data.access_token, data.refresh_token);
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { full_name: string; email: string; password: string }) =>
      (await api.post<TokenResponse>("/auth/register", payload)).data,
    onSuccess: (data) => {
      setTokens(data.access_token, data.refresh_token);
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return () => {
    clearTokens();
    queryClient.clear();
    navigate("/");
  };
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: async (payload: { email: string }) =>
      (await api.post<MessageResponse>("/auth/forgot-password", payload)).data,
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: async (payload: { token: string; password: string; confirm_password: string }) =>
      (await api.post<MessageResponse>("/auth/reset-password", payload)).data,
  });
}

export function useMagicLinkRequest() {
  return useMutation({
    mutationFn: async (payload: { email: string }) =>
      (await api.post<MessageResponse>("/auth/magic-link", payload)).data,
  });
}

export function useMagicLinkVerify() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { token: string }) =>
      (await api.post<TokenResponse>("/auth/magic-link/verify", payload)).data,
    onSuccess: (data) => {
      setTokens(data.access_token, data.refresh_token);
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
}

export function useTelegramWebAppLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { init_data: string }) =>
      (await api.post<TokenResponse>("/auth/telegram-webapp", payload)).data,
    onSuccess: (data) => {
      setTokens(data.access_token, data.refresh_token);
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
}
