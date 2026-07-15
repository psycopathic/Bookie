const env = (globalThis as typeof globalThis & {
  process?: { env?: Record<string, string | undefined> };
}).process?.env;

export const API_URL = env?.EXPO_PUBLIC_API_URL ?? '';

if (!API_URL) {
  console.warn('[API] EXPO_PUBLIC_API_URL is not set');
} else {
  console.log('[API] Using backend URL:', API_URL);
}

export async function checkApiConnection(): Promise<boolean> {
  if (!API_URL) return false;

  const baseUrl = API_URL.replace(/\/api\/?$/, '');
  const healthUrl = `${baseUrl}/health`;

  try {
    const response = await fetch(healthUrl, { method: 'GET' });
    if (response.ok) {
      console.log('[API] Backend connection OK:', healthUrl);
      return true;
    }
    console.warn('[API] Backend health check failed with status:', response.status);
    return false;
  } catch (error) {
    console.error('[API] Backend connection failed:', healthUrl, error);
    return false;
  }
}
