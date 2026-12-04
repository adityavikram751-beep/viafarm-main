
import Cookies from "js-cookie";

const COOKIE_KEY = "viafarm_admin_token";

export function setToken(token: string) {
  Cookies.set(COOKIE_KEY, token, {
    expires: 7,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  });
}

export function getToken(): string | null {
  return Cookies.get(COOKIE_KEY) || null;
}

export function clearToken() {
  Cookies.remove(COOKIE_KEY, { path: "/" });
}

export function getAuthConfig() {
  const token = getToken();

  if (!token) {
    throw new Error("No auth token found. Please login again.");
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };
}
