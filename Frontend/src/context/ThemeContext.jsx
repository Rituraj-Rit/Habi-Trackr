import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    let savedTheme = "dark";
    try {
      const storedTheme = localStorage.getItem("habitrackr-theme");
      if (storedTheme === "light" || storedTheme === "dark") savedTheme = storedTheme;
    } catch {
      // Storage can be unavailable in restricted browser contexts.
    }
    document.documentElement.dataset.theme = savedTheme;
    return savedTheme;
  });

  const setThemePreference = (nextTheme) => {
    const next = nextTheme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("habitrackr-theme", next);
    } catch {
      // The in-memory preference still applies when storage is unavailable.
    }
    setTheme(next);
  };

  return (
    <ThemeContext.Provider value={{
      theme,
      setTheme: setThemePreference,
      toggleTheme: () => setThemePreference(theme === "light" ? "dark" : "light"),
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
