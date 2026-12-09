const configuredApiBase = import.meta.env.VITE_API_URL;

export const API_BASE = (
  configuredApiBase || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export function apiUrl(path) {
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}