import { createContext, useContext } from 'react';

export const VoiceGuideContext = createContext();

export const useVoiceGuide = () => {
  const context = useContext(VoiceGuideContext);
  if (!context) {
    throw new Error('useVoiceGuide must be used within VoiceGuideProvider');
  }
  return context;
};
