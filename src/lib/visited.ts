import { useSyncExternalStore } from "react";

const STORAGE_KEY = "wonders-visited";
const listeners = new Set<() => void>();
const EMPTY_SET: Set<string> = new Set();

let cachedSet: Set<string> | null = null;

function readSet(): Set<string> {
  if (typeof window === "undefined") return EMPTY_SET;
  if (cachedSet) return cachedSet;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    cachedSet = new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    cachedSet = new Set();
  }
  return cachedSet;
}

function writeSet(set: Set<string>) {
  cachedSet = set;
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
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      cachedSet = null;
    }
    callback();
  };
  listeners.add(callback);
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

export function useIsVisited(nameEn: string): boolean {
  return useSyncExternalStore(
    subscribe,
    () => isVisited(nameEn),
    () => false,
  );
}

export function useVisitedSet(): Set<string> {
  return useSyncExternalStore(subscribe, readSet, () => EMPTY_SET);
}
