const fallbackApiBaseUrl = 'http://localhost:8000';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;

function resolveApiBaseUrl(value: string | undefined): string {
  if (!value) {
    console.warn(
      `[runtime-config] VITE_API_BASE_URL is missing, using fallback ${fallbackApiBaseUrl}`,
    );
    return fallbackApiBaseUrl;
  }

  try {
    const parsed = new URL(value);
    return parsed.toString().replace(/\/$/, '');
  } catch {
    console.warn(
      `[runtime-config] VITE_API_BASE_URL is invalid ("${value}"), using fallback ${fallbackApiBaseUrl}`,
    );
    return fallbackApiBaseUrl;
  }
}

export const API_BASE_URL = resolveApiBaseUrl(rawBaseUrl);
