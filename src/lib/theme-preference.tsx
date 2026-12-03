import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Appearance, type ColorSchemeName } from "react-native";

const STORAGE_KEY = "unilife-theme-preference";
type ThemePreferenceValue = {
  scheme: "light" | "dark";
  setScheme: (scheme: "light" | "dark") => Promise<void>;
};

const ThemePreferenceContext = createContext<ThemePreferenceValue>({
  scheme: "light",
  setScheme: async () => {},
});

export function ThemePreferenceProvider({ children }: { children: React.ReactNode }) {
  const [scheme, setSchemeState] = useState<"light" | "dark">("light");

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      const next = saved === "dark" ? "dark" : "light";
      if (active) {
        setSchemeState(next);
        Appearance.setColorScheme(next as ColorSchemeName);
      }
    }).catch(() => Appearance.setColorScheme("light"));
    return () => { active = false; };
  }, []);

  const setScheme = useCallback(async (next: "light" | "dark") => {
    setSchemeState(next);
    Appearance.setColorScheme(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, next);
    } catch {
      // El modo elegido se conserva durante esta sesión aunque falle el almacenamiento.
    }
  }, []);

  const value = useMemo(() => ({ scheme, setScheme }), [scheme, setScheme]);
  return <ThemePreferenceContext.Provider value={value}>{children}</ThemePreferenceContext.Provider>;
}

export function useThemePreference() {
  return useContext(ThemePreferenceContext);
}
