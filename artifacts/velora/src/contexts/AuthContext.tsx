import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useLocation } from "wouter";
import { User, AuthResponse } from "@workspace/api-client-react";
import { getMe, setAuthTokenGetter } from "@workspace/api-client-react";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (data: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = "velora_auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();

  const handleLogin = useCallback((data: AuthResponse) => {
    setUser(data.user);
    setToken(data.accessToken);
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        user: data.user,
        token: data.accessToken,
        refreshToken: data.refreshToken,
      })
    );
  }, []);

  const handleLogout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setLocation("/login");
  }, [setLocation]);

  useEffect(() => {
    // Set up the api client auth getter
    setAuthTokenGetter(() => {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const { token } = JSON.parse(stored);
        return token;
      }
      return null;
    });

    const initAuth = async () => {
      try {
        const stored = localStorage.getItem(AUTH_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setToken(parsed.token);
          setUser(parsed.user);
          
          // Verify token is still valid
          const freshUser = await getMe();
          setUser(freshUser);
          
          // Update stored user
          localStorage.setItem(
            AUTH_STORAGE_KEY,
            JSON.stringify({
              ...parsed,
              user: freshUser,
            })
          );
        }
      } catch (error) {
        console.error("Auth init failed", error);
        handleLogout();
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, [handleLogout]);

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login: handleLogin, logout: handleLogout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
