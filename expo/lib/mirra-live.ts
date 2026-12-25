import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

import { BackendUnavailableError } from "@/lib/lovable-api";

// Live data from Mirra, kept between screens so a screen opens with what was last seen and then refreshes.
const cache = new Map<string, unknown>();

export function clearLive() {
  cache.clear();
}

export type Live<T> = {
  data: T | undefined;
  state: "loading" | "ready" | "failed" | "unavailable";
  reload: () => void;
  /** Replaces what is shown at once, after the person's own change. */
  put: (next: T) => void;
};

/** Loads `key` when the screen opens and again each time it comes back into view. A null key loads nothing. */
export function useLive<T>(key: string | null, load: () => Promise<T>): Live<T> {
  const [, bump] = useState(0);
  const [state, setState] = useState<Live<T>["state"]>("loading");
  const loader = useRef(load);
  loader.current = load;
  const current = useRef(key);
  current.current = key;

  const reload = useCallback(() => {
    if (key === null) return;
    if (!cache.has(key)) setState("loading");
    loader
      .current()
      .then((data) => {
        cache.set(key, data);
        if (current.current !== key) return;
        setState("ready");
        bump((n) => n + 1);
      })
      .catch((error: unknown) => {
        if (current.current !== key) return;
        if (cache.has(key)) return;
        setState(error instanceof BackendUnavailableError ? "unavailable" : "failed");
      });
  }, [key]);

  useEffect(() => {
    if (key !== null && cache.has(key)) setState("ready");
  }, [key]);
  useFocusEffect(reload);

  const put = useCallback(
    (next: T) => {
      if (key === null) return;
      cache.set(key, next);
      bump((n) => n + 1);
    },
    [key],
  );

  const data = key !== null && cache.has(key) ? (cache.get(key) as T) : undefined;
  return { data, state: data !== undefined ? "ready" : state, reload, put };
}
