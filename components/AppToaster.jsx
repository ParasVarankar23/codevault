"use client";

import { Toaster } from "react-hot-toast";
import { useTheme } from "@/context/ThemeContext";

export default function AppToaster() {
  const { mode } = useTheme();

  return (
    <Toaster
      position="top-center"
      toastOptions={{
        duration: 2500,
        style: {
          background: mode === "dark" ? "#111827" : "#ffffff",
          color: mode === "dark" ? "#F8FAFC" : "#0F172A",
          border: "1px solid rgba(249,115,22,0.25)",
          borderRadius: "14px",
          padding: "12px 14px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
        },
        success: {
          iconTheme: {
            primary: "#F97316",
            secondary: "#ffffff",
          },
        },
        error: {
          iconTheme: {
            primary: "#ef4444",
            secondary: "#ffffff",
          },
        },
      }}
    />
  );
}