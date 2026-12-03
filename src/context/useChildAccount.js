import { createContext, useContext } from 'react';

export const ChildAccountContext = createContext();

export const useChildAccount = () => {
  const context = useContext(ChildAccountContext);
  if (!context) {
    throw new Error('useChildAccount must be used within ChildAccountProvider');
  }
  return context;
};
