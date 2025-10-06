"use client";

import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  return (
    <>
      <div className="flex items-center">
        <div className="flex items-center mr-5 space-x-2 text-gray-900 dark:text-gray-100">
          <span>Firebase เชื่อมต่อแล้ว</span>
        </div>

        <button
          type="button"
          className="relative cursor-pointer p-4 mr-3 border-2 rounded-md hover:opacity-70"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          <Moon className="absolute top-1 left-1 scale-100 dark:scale-0" />
          <Sun className="absolute top-1 left-1 scale-0 dark:scale-100" />
        </button>
      </div>
    </>
  );
}
