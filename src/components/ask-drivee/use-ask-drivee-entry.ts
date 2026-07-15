import { useEffect, useState } from "react";

export type AskDriveeEntryState = "banner" | "pill" | "hidden";
const STORAGE_KEY = "drivee_ask_entry_state";
const EVENT = "drivee_ask_entry_state_change";

function read(): AskDriveeEntryState {
  if (typeof window === "undefined") return "banner";
  const s = window.localStorage.getItem(STORAGE_KEY);
  return s === "pill" || s === "hidden" ? s : "banner";
}

export function useAskDriveeEntry() {
  const [state, setStateRaw] = useState<AskDriveeEntryState>("banner");

  useEffect(() => {
    setStateRaw(read());
    const handler = () => setStateRaw(read());
    window.addEventListener(EVENT, handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener(EVENT, handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const setState = (next: AskDriveeEntryState) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    setStateRaw(next);
    window.dispatchEvent(new Event(EVENT));
  };

  return { state, setState };
}
