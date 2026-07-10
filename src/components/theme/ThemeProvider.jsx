// src/components/theme/ThemeProvider.jsx
// Tema claro/oscuro de ACORFFI.
// - Por defecto sigue el sistema del usuario.
// - Si el usuario elige manualmente, se recuerda en localStorage.
// - Setea data-theme en <html>, así TODAS las páginas reaccionan vía CSS vars.

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

const STORAGE_KEY = "acorffi-theme";
const ThemeCtx = createContext({ theme: "light", toggle: () => {}, setTheme: () => {} });

export function useTheme() {
  return useContext(ThemeCtx);
}

function getInitial() {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage?.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitial);

  // Aplica el tema al <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme;
  }, [theme]);

  // Si el usuario NO eligió manualmente, seguir los cambios del sistema en vivo
  useEffect(() => {
    if (window.localStorage?.getItem(STORAGE_KEY)) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e) => setThemeState(e.matches ? "dark" : "light");
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const setTheme = useCallback((t) => {
    setThemeState(t);
    try { window.localStorage?.setItem(STORAGE_KEY, t); } catch (_) {}
  }, []);

  const toggle = useCallback(() => setTheme(theme === "dark" ? "light" : "dark"), [theme, setTheme]);

  return <ThemeCtx.Provider value={{ theme, toggle, setTheme }}>{children}</ThemeCtx.Provider>;
}