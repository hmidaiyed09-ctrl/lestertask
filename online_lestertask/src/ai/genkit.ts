import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import { loadFromLocalStorage, STORAGE_KEYS } from '@/lib/localStorage';

// Get the selected model from localStorage or use default
const getSelectedModel = () => {
  if (typeof window !== 'undefined') {
    const settings = loadFromLocalStorage(
      STORAGE_KEYS.AI_SETTINGS,
      { geminiModel: 'googleai/gemini-2.5-flash' }
    );
    return settings.geminiModel;
  }
  return 'googleai/gemini-2.5-flash';
};

export const ai = genkit({
  plugins: [googleAI()],
  model: getSelectedModel(),
});

// Function to get the current model (for use in flows)
export const getCurrentModel = () => {
  return getSelectedModel();
};
