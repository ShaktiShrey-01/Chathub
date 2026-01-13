import { create } from "zustand";

export const useThemeStore = create((set) => {
  const savedTheme = localStorage.getItem("chat-theme")
  document.documentElement.setAttribute("data-theme", savedTheme);

  return {
    theme: savedTheme,
    setTheme: (theme) => {
      document.documentElement.setAttribute("data-theme", theme);
      localStorage.setItem("chat-theme", theme);
      set({ theme });
    },
  };
});
