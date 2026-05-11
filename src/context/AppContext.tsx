import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AppContextType {
  isCompleted: boolean;
  setIsCompleted: (value: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  return (
    <AppContext.Provider value={{ isCompleted, setIsCompleted }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
