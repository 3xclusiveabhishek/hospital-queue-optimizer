import { Platform } from 'react-native';

/**
 * API base URL for the FastAPI backend.
 * - Web / iOS simulator: localhost
 * - Android emulator: 10.0.2.2 maps to host machine
 * Override with EXPO_PUBLIC_API_URL in .env
 */
function resolveApiUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl) return envUrl.replace(/\/$/, '');

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000';
  }
  return 'http://localhost:8000';
}

export const API_BASE_URL = resolveApiUrl();

/** When true, stores prefer live API; falls back to mock data if unreachable */
export const USE_LIVE_API = process.env.EXPO_PUBLIC_USE_MOCK !== 'true';
