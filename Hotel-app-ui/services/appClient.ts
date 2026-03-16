import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const BASE_URL = Platform.OS === "web"
  ? "http://localhost:5000/api"
  : "http://192.168.1.103:5000/api"; // replace with your LAN IP

// ─── Token helpers ────────────────────────────────────────────────────────────
export const storeTokens = async (accessToken: string, refreshToken: string) => {
  await AsyncStorage.multiSet([
    ["accessToken", accessToken],
    ["refreshToken", refreshToken],
  ]);
};

export const clearTokens = async () => {
  await AsyncStorage.multiRemove(["accessToken", "refreshToken"]);
};

const getTokens = async () => ({
  access:  await AsyncStorage.getItem("accessToken"),
  refresh: await AsyncStorage.getItem("refreshToken"),
});

// ─── Core fetch with auto-refresh ────────────────────────────────────────────
const request = async (
  endpoint: string,
  options: RequestInit = {},
  retry = true,
): Promise<any> => {
  const { access, refresh } = await getTokens();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(access ? { Authorization: `Bearer ${access}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });

  if (res.status === 401 && retry && refresh) {
    const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: refresh }),
    });

    if (refreshRes.ok) {
      const { accessToken, refreshToken: newRefresh } = await refreshRes.json();
      await storeTokens(accessToken, newRefresh);
      return request(endpoint, options, false);
    } else {
      await clearTokens();
      throw new Error("SESSION_EXPIRED");
    }
  }

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

// ─── Auth API ─────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (name: string, email: string, password: string) =>
    request("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) }),

  verifyOTP: (userId: string, otp: string) =>
    request("/auth/verify-otp", { method: "POST", body: JSON.stringify({ userId, otp }) }),

  resendOTP: (userId: string) =>
    request("/auth/resend-otp", { method: "POST", body: JSON.stringify({ userId }) }),

  login: (email: string, password: string, rememberMe = false) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password, rememberMe }) }),

  forgotPassword: (email: string) =>
    request("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }),

  resetPassword: (token: string, newPassword: string) =>
    request("/auth/reset-password", { method: "POST", body: JSON.stringify({ token, newPassword }) }),

  changePassword: (currentPassword: string, newPassword: string) =>
    request("/auth/change-password", { method: "POST", body: JSON.stringify({ currentPassword, newPassword }) }),

  getMe: () => request("/auth/me"),

  updateProfile: (name: string, phone: string) =>
    request("/auth/profile", { method: "PUT", body: JSON.stringify({ name, phone }) }),
};

// ─── Hotel API ────────────────────────────────────────────────────────────────
export const hotelAPI = {
  // Get all hotels with optional filters
  // params: { category?, search?, popular?, bestToday? }
  getHotels: (params: Record<string, string> = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/hotels${query ? `?${query}` : ''}`);
  },

  // Get single hotel by ID
  getHotel: (id: string) => request(`/hotels/${id}`),

  // Admin: create hotel
  createHotel: (data: {
    name: string;
    location: string;
    city: string;
    price: number;
    rating?: number;
    image?: string;
    category?: string;
    description?: string;
    beds?: number;
    baths?: number;
    isPopular?: boolean;
    isBestToday?: boolean;
    originalPrice?: number;
  }) =>
    request("/hotels", { method: "POST", body: JSON.stringify(data) }),

  // Admin: update hotel
  updateHotel: (id: string, data: Record<string, any>) =>
    request(`/hotels/${id}`, { method: "PUT", body: JSON.stringify(data) }),

  // Admin: delete hotel
  deleteHotel: (id: string) =>
    request(`/hotels/${id}`, { method: "DELETE" }),
};
