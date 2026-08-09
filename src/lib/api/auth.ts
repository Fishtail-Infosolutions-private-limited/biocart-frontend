import { LoginFormInputs } from "../schema";
import { User } from "../types";
import { axiosInstance } from "./config";

export interface LoginResponse {
  success: boolean;
  message: string;
  data: { user: User; token: string };
}

export const login = async (data: LoginFormInputs): Promise<LoginResponse> => {
  const response = await axiosInstance.post<LoginResponse>("/login", data);
  return response.data;
};
