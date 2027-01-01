const defaultServerUrl = import.meta.env.DEV
  ? "http://localhost:5001"
  : "https://wechat-8ume.onrender.com";

const apiUrl = import.meta.env.VITE_API_URL || `${defaultServerUrl}/api`;

export const API_BASE_URL = apiUrl;
export const SOCKET_BASE_URL =
  import.meta.env.VITE_SOCKET_URL ||
  apiUrl.replace(/\/api\/?$/, "");
