// src/hooks/useAuth.ts - Custom authentication hook
import { useEffect, useState } from "react";
import { useAuthStore } from "@/lib/store";
import api from "@/lib/api";

export const useAuth = () => {
  const { user, accessToken, setUser, setTokens, logout } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on mount
    const checkAuth = async () => {
      const token = localStorage.getItem("accessToken");
      if (token) {
        try {
          const response = await api.get("/users/profile");
          if (response.data.success) {
            setUser(response.data.data);
          }
        } catch (error) {
          logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  return {
    user,
    accessToken,
    loading,
    isAuthenticated: !!user,
    setTokens,
    logout,
  };
};
