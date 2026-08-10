import { axiosInstance } from "../config";
import {
  AnalyticsSummary,
  DailyAnalytics,
  ProductAnalytics,
  StoreAnalytics,
  CountryAnalytics,
  DeviceAnalytics,
} from "@/lib/types";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const getAnalyticsSummary = async (
  days = 30
): Promise<ApiResponse<AnalyticsSummary>> => {
  const response = await axiosInstance.get<ApiResponse<AnalyticsSummary>>(
    `/analytics?days=${days}`
  );
  return response.data;
};

export const getDailyAnalytics = async (
  days = 30
): Promise<ApiResponse<DailyAnalytics[]>> => {
  const response = await axiosInstance.get<ApiResponse<DailyAnalytics[]>>(
    `/analytics/daily?days=${days}`
  );
  return response.data;
};

export const getProductAnalytics = async (
  days = 30,
  limit = 10
): Promise<ApiResponse<ProductAnalytics[]>> => {
  const response = await axiosInstance.get<ApiResponse<ProductAnalytics[]>>(
    `/analytics/products?days=${days}&limit=${limit}`
  );
  return response.data;
};

export const getStoreAnalytics = async (
  days = 30
): Promise<ApiResponse<StoreAnalytics[]>> => {
  const response = await axiosInstance.get<ApiResponse<StoreAnalytics[]>>(
    `/analytics/stores?days=${days}`
  );
  return response.data;
};

export const getTopProducts = async (
  days = 30,
  limit = 5
): Promise<ApiResponse<ProductAnalytics[]>> => {
  const response = await axiosInstance.get<ApiResponse<ProductAnalytics[]>>(
    `/analytics/top-products?days=${days}&limit=${limit}`
  );
  return response.data;
};

export const getCountryAnalytics = async (
  days = 30
): Promise<ApiResponse<CountryAnalytics[]>> => {
  const response = await axiosInstance.get<ApiResponse<CountryAnalytics[]>>(
    `/analytics/countries?days=${days}`
  );
  return response.data;
};

export const getDeviceAnalytics = async (
  days = 30
): Promise<ApiResponse<DeviceAnalytics[]>> => {
  const response = await axiosInstance.get<ApiResponse<DeviceAnalytics[]>>(
    `/analytics/devices?days=${days}`
  );
  return response.data;
};
