import { LoginFormInputs, RegisterFormInputs, ForgotPasswordFormInputs, ResetPasswordFormInputs } from "../schema";
import { User } from "../types";
import { axiosInstance } from "./config";

// ─── Auth Response Types ──────────────────────────────────────────

export interface AuthResponse {
  success: boolean;
  message: string;
  data: { user: User; token: string };
}

export interface ProfileResponse {
  success: boolean;
  message: string;
  data: { user: User & { profile?: Record<string, unknown> } };
}

export interface ApiMessageResponse {
  success: boolean;
  message: string;
  errors?: Record<string, string[]> | null;
}

export interface ChangePasswordInputs {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}

// ─── Login / Register / Logout ────────────────────────────────────

export const login = async (data: LoginFormInputs): Promise<AuthResponse> => {
  const response = await axiosInstance.post<AuthResponse>("/login", data);
  return response.data;
};

export const register = async (data: RegisterFormInputs): Promise<AuthResponse> => {
  const response = await axiosInstance.post<AuthResponse>("/register", data);
  return response.data;
};

export const logout = async (): Promise<ApiMessageResponse> => {
  const response = await axiosInstance.post("/logout");
  return response.data;
};

// ─── Profile ──────────────────────────────────────────────────────

export const getProfile = async (): Promise<ProfileResponse> => {
  const response = await axiosInstance.get<ProfileResponse>("/profile");
  return response.data;
};

export const changePassword = async (data: ChangePasswordInputs): Promise<ApiMessageResponse> => {
  const response = await axiosInstance.post<ApiMessageResponse>("/change-password", data);
  return response.data;
};

// ─── Email Verification ──────────────────────────────────────────

/** Resend verification email — requires auth token (logged-in user) */
export const resendVerificationEmail = async (): Promise<ApiMessageResponse> => {
  const response = await axiosInstance.post("/email/resend");
  return response.data;
};

/** Resend verification email by email address — no auth required */
export const resendVerificationByEmail = async (email: string): Promise<ApiMessageResponse> => {
  const response = await axiosInstance.post("/email/resend-by-email", { email });
  return response.data;
};

// ─── Forgot / Reset Password ────────────────────────────────────

export const forgotPassword = async (data: ForgotPasswordFormInputs): Promise<ApiMessageResponse> => {
  const response = await axiosInstance.post("/forgot-password", data);
  return response.data;
};

export const verifyResetToken = async (data: { email: string; token: string }): Promise<ApiMessageResponse> => {
  const response = await axiosInstance.post("/verify-reset-token", data);
  return response.data;
};

export const resetPassword = async (data: ResetPasswordFormInputs): Promise<ApiMessageResponse> => {
  const response = await axiosInstance.post("/reset-password", data);
  return response.data;
};

// ─── Google OAuth ────────────────────────────────────────────────

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

/** Redirect the browser to the Google OAuth page handled by Laravel backend */
export const googleOAuthRedirect = () => {
  window.location.href = `${API_BASE}/auth/google/redirect`;
};
