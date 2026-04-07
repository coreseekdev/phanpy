import { createContext } from 'preact/compat';
import { useContext } from 'preact/hooks';
import { ComponentChildren } from 'preact';

interface AuthProviderProps {
  children: ComponentChildren;
  value: boolean;
}

const AuthContext = createContext(false);

export function AuthProvider({ children, value }: AuthProviderProps) {
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): boolean {
  return useContext(AuthContext);
}
