// src/context/NotificationContext.jsx
import React, { createContext, useState, useContext, useCallback } from "react";
import toast from "react-hot-toast";

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotification must be used within NotificationProvider");
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Welcome!",
      message: "Welcome to the Student Management System",
      read: false,
      type: "info",
      createdAt: new Date(),
    },
    {
      id: 2,
      title: "System Update",
      message: "New features available in the latest update",
      read: false,
      type: "info",
      createdAt: new Date(),
    },
  ]);

  const addNotification = useCallback(({ title, message, type = "info" }) => {
    const newNotif = {
      id: Date.now(),
      title,
      message,
      type,
      read: false,
      createdAt: new Date(),
    };
    setNotifications((prev) => [newNotif, ...prev]);
    toast[type === "error" ? "error" : type === "success" ? "success" : "custom"](message);
  }, []);

  const markAsRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        addNotification,
        markAsRead,
        markAllAsRead,
        removeNotification,
        unreadCount,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};