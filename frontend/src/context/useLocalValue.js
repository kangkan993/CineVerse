import { useState } from "react";
import { useAuth } from "./AuthContext";

export function useLocalValue(name, fallback) {
  const { user } = useAuth();
  const key = "cineverse-" + name + ":" + user.emailId;
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  });
  function save(next) {
    setValue(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Keep edits in memory when browser storage is unavailable.
    }
  }
  return [value, save];
}
