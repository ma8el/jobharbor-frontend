const fallbackApiBaseUrl = 'http://localhost:8000';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;
const isDevOrTest = import.meta.env.DEV || import.meta.env.MODE === 'test';

function resolveApiBaseUrl(value: string | undefined): string {
  if (!value) {
    if (!isDevOrTest) {
      throw new Error('[runtime-config] VITE_API_BASE_URL is required in production builds.');
    }

    console.warn(
      `[runtime-config] VITE_API_BASE_URL is missing, using fallback ${fallbackApiBaseUrl}`,
    );
    return fallbackApiBaseUrl;
  }

  try {
    const parsed = new URL(value);
    return parsed.toString().replace(/\/$/, '');
  } catch {
    if (!isDevOrTest) {
      throw new Error('[runtime-config] VITE_API_BASE_URL must be a valid absolute URL.');
    }

    console.warn(
      `[runtime-config] VITE_API_BASE_URL is invalid ("${value}"), using fallback ${fallbackApiBaseUrl}`,
    );
    return fallbackApiBaseUrl;
  }
}

export const API_BASE_URL = resolveApiBaseUrl(rawBaseUrl);
