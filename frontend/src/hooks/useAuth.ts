import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  loginUser,
  registerUser,
  getCurrentUser,
  logoutUser,
  type UserResponse,
  type TokenResponse,
} from "../api/auth";
import { setAuthToken, getAuthToken } from "../api/client";

export interface AuthState {
  user: UserResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export function useAuth() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserResponse | null>(null);
  const [token, setToken] = useState<string | null>(() => getAuthToken());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch current user when token is available
  const fetchCurrentUser = useCallback(async () => {
    const currentToken = getAuthToken();
    if (!currentToken) {
      setUser(null);
      setToken(null);
      return;
    }

    try {
      const userData = await getCurrentUser();
      setUser(userData);
      setError(null);
    } catch (err) {
      // Token may be expired or invalid - clear user but keep token for re-auth
      setUser(null);
      setError(
        err instanceof Error ? err.message : "Session expired. Please login again."
      );
    }
  }, []);

  // Initialize auth state from localStorage on mount
  useEffect(() => {
    const storedToken = getAuthToken();
    if (storedToken) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void fetchCurrentUser();
    } else {
      setError(null);
    }
    setIsLoading(false);
  }, [fetchCurrentUser]);

  const login = async (email: string, password: string): Promise<TokenResponse> => {
    setError(null);
    setIsLoading(true);
    try {
      const tokenData = await loginUser({ email, password });
      setToken(tokenData.access_token);
      setAuthToken(tokenData.access_token);
      // Fetch user profile after login (non-critical - token is the source of truth)
      try {
        const userData = await getCurrentUser();
        setUser(userData);
      } catch {
        // User profile fetch failed, but token is valid.
        // User profile will be fetched on next app load or via refetchUser.
      }
      return tokenData;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Login failed";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (
    fullName: string,
    email: string,
    password: string
  ): Promise<UserResponse> => {
    setError(null);
    setIsLoading(true);
    try {
      const userData = await registerUser({ full_name: fullName, email, password });
      return userData;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Registration failed";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // Ignore logout errors - always clear local state
    }
    setUser(null);
    setToken(null);
    setAuthToken(null);
    setError(null);
    navigate("/", { replace: true });
  };

  return {
    user,
    token,
    isAuthenticated: !!user && !!token,
    isLoading,
    error,
    login,
    register,
    logout,
    refetchUser: fetchCurrentUser,
  };
}
