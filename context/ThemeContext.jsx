"use client";

import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
    const [mode, setMode] = useState("light");       // light | dark
    const [color, setColor] = useState("#3B82F6");   // light theme color
    const [darkColor, setDarkColor] = useState("#1E3A8A"); // dark theme color

    const [mounted, setMounted] = useState(false);

    /* ============================================
       LOAD FROM LOCAL STORAGE
    ============================================ */
    useEffect(() => {
        const savedMode = localStorage.getItem("themeMode");
        const savedColor = localStorage.getItem("themeColor");
        const savedDarkColor = localStorage.getItem("themeDarkColor");

        if (savedMode) setMode(savedMode);
        if (savedColor) setColor(savedColor);
        if (savedDarkColor) setDarkColor(savedDarkColor);

        setMounted(true);
    }, []);

    /* ============================================
       APPLY THEME TO HTML ROOT
    ============================================ */
    useEffect(() => {
        if (!mounted) return;

        // Ensure both classes are explicitly set so CSS targeting
        // `html.dark` and `html.light` works reliably.
        document.documentElement.classList.toggle("dark", mode === "dark");
        document.documentElement.classList.toggle("light", mode === "light");

        document.documentElement.style.setProperty("--theme-color", color);
        document.documentElement.style.setProperty("--theme-dark-color", darkColor);

        localStorage.setItem("themeMode", mode);
        localStorage.setItem("themeColor", color);
        localStorage.setItem("themeDarkColor", darkColor);
    }, [mode, color, darkColor, mounted]);

    /* ============================================
       TOGGLE LIGHT/DARK
    ============================================ */
    const toggleMode = () => {
        setMode(prev => (prev === "light" ? "dark" : "light"));
    };

    /* ============================================
       APPLY THEME FROM BACKEND (Profile Page)
    ============================================ */
    const applyBackendTheme = (theme) => {
        if (!theme) return;

        // Only override values that are explicitly provided by backend theme
        if (theme.mode) setMode(theme.mode);

        if (theme.color) {
            setColor(theme.color);
            setDarkColor(theme.darkColor || theme.color);
        }
    };

    return (
        <ThemeContext.Provider
            value={{
                mode,
                color,
                darkColor,
                toggleMode,
                applyBackendTheme,
                mounted,
                // Backward compatibility aliases
                theme: mode,
                toggleTheme: toggleMode,
            }}
        >
            {mounted ? children : null}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    return useContext(ThemeContext);
}