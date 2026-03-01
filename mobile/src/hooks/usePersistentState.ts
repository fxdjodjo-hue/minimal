import AsyncStorage from "@react-native-async-storage/async-storage";
import { SetStateAction, useCallback, useEffect, useState } from "react";

export const usePersistentState = <T,>(key: string, defaultValue: T) => {
  const [value, setValue] = useState<T>(defaultValue);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(key);
        if (raw !== null && mounted) {
          setValue(JSON.parse(raw) as T);
        }
      } catch {
        // Keep default value if persistence fails.
      } finally {
        if (mounted) {
          setReady(true);
        }
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [key]);

  const persistValue = useCallback(
    (next: SetStateAction<T>) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        void AsyncStorage.setItem(key, JSON.stringify(resolved)).catch(() => {
          // Ignore persistence failures at runtime.
        });
        return resolved;
      });
    },
    [key]
  );

  return {
    value,
    setValue: persistValue,
    ready,
  };
};
