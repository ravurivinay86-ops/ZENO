const configuredApiBase = import.meta.env.VITE_API_URL;

export const API_BASE = (
  configuredApiBase || "https://zeno-api-70qi.onrender.com"
).replace(/[/.]+$/, "");

export function apiUrl(path) {
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}
