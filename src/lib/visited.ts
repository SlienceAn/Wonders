import { useSyncExternalStore } from "react";

const STORAGE_KEY = "wonders-visited";
const listeners = new Set<() => void>();

function readSet(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function writeSet(set: Set<string>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // localStorage unavailable (private mode etc.) — visited state just won't persist
  }
  for (const listener of listeners) listener();
}

export function isVisited(nameEn: string): boolean {
  return readSet().has(nameEn);
}

export function toggleVisited(nameEn: string): boolean {
  const set = readSet();
  if (set.has(nameEn)) {
    set.delete(nameEn);
  } else {
    set.add(nameEn);
  }
  writeSet(set);
  return set.has(nameEn);
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

export function useIsVisited(nameEn: string): boolean {
  return useSyncExternalStore(
    subscribe,
    () => isVisited(nameEn),
    () => false,
  );
}
