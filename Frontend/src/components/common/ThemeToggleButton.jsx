import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function ThemeToggleButton({ className = "", showLabel = false }) {
  const { theme, toggleTheme } = useTheme();
  const label = theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      onClick={toggleTheme}
      title={label}
      aria-label={label}
      aria-pressed={theme === "light"}
    >
      {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
      {showLabel && <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>}
    </button>
  );
}