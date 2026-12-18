import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

// What this phone remembers: the looks the person saved and whether they cleared the examples.
type State = { saved: string[]; examplesCleared: boolean };

const KEY = "mirra.state.v1";
let state: State = { saved: [], examplesCleared: false };
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}

AsyncStorage.getItem(KEY)
  .then((raw) => {
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<State>;
    state = { saved: parsed.saved ?? [], examplesCleared: parsed.examplesCleared ?? false };
    listeners.forEach((l) => l());
  })
  .catch(() => {});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useMirra(): State {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function toggleSaved(id: string) {
  const saved = state.saved.includes(id) ? state.saved.filter((s) => s !== id) : [id, ...state.saved];
  set({ ...state, saved });
}

export function setExamplesCleared(cleared: boolean) {
  set({ ...state, examplesCleared: cleared });
}
