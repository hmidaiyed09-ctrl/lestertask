import { loadFromLocalStorage, STORAGE_KEYS } from './localStorage';

export function getCurrentGeminiModel(): string {
  if (typeof window !== 'undefined') {
    const settings = loadFromLocalStorage(
      STORAGE_KEYS.AI_SETTINGS,
      { geminiModel: 'googleai/gemini-2.5-flash' }
    );
    return settings.geminiModel;
  }
  return 'googleai/gemini-2.5-flash';
}

// For server-side use, we need to pass the model from client
export function getCurrentGeminiModelClient(): string {
  const settings = loadFromLocalStorage(
    STORAGE_KEYS.AI_SETTINGS,
    { geminiModel: 'googleai/gemini-2.5-flash' }
  );
  return settings.geminiModel;
}
