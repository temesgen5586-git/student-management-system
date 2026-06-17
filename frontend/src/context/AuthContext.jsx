// src/context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from "react";
import { login as apiLogin, logout as apiLogout, getCurrentUser } from "../services/authService";
import toast from "react-hot-toast";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem("accessToken") || null);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const userData = await getCurrentUser();
          setUser(userData);
        } catch (error) {
          console.error("Auth initialization error:", error);
          localStorage.removeItem("accessToken");
          setToken(null);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, [token]);

  const login = async (email, password) => {
    try {
      const response = await apiLogin(email, password);
      const { accessToken, user: userData } = response;
      localStorage.setItem("accessToken", accessToken);
      setToken(accessToken);
      setUser(userData);
      toast.success(`Welcome back, ${userData.fullName || userData.email}!`);
      return { success: true, user: userData };
    } catch (error) {
      const message = error.response?.data?.message || "Login failed. Please try again.";
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    try {
      await apiLogout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("accessToken");
      setToken(null);
      setUser(null);
      toast.success("Logged out successfully");
    }
  };

  const hasRole = (roles) => {
    if (!user) return false;
    if (!Array.isArray(roles)) roles = [roles];
    return roles.includes(user.role);
  };

  const value = {
    user,
    setUser,
    token,
    loading,
    login,
    logout,
    hasRole,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    isDean: user?.role === "dean",
    isHOD: user?.role === "hod",
    isTeacher: user?.role === "teacher",
    isStudent: user?.role === "student",
    isFinance: user?.role === "finance",
    isHR: user?.role === "hr",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};





