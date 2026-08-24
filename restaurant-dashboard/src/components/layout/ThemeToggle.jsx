import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function ThemeToggle({ compact = false }) {
  const { theme, setTheme } = useTheme();

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"
        aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        title={theme === "dark" ? "Light theme" : "Dark theme"}
      >
        {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
      </button>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        onClick={() => setTheme("light")}
        className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
          theme === "light"
            ? "border-yellow-500 bg-yellow-50 text-yellow-800"
            : "border-gray-200 hover:bg-gray-50"
        }`}
      >
        <Sun size={18} />
        Light
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
          theme === "dark"
            ? "border-yellow-500 bg-yellow-50 text-yellow-800"
            : "border-gray-200 hover:bg-gray-50"
        }`}
      >
        <Moon size={18} />
        Dark
      </button>
    </div>
  );
}
