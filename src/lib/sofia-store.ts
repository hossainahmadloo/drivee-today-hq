import { useSyncExternalStore } from "react";

type State = {
  collapsed: boolean;
  drawerOpen: boolean;
  dismissed: boolean;
  heroHidden: boolean;
  restoreNonce: number;
};

let state: State = {
  collapsed: false,
  drawerOpen: false,
  dismissed: false,
  heroHidden: false,
  restoreNonce: 0,
};
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export const sofiaStore = {
  get: () => state,
  set: (patch: Partial<State>) => {
    state = { ...state, ...patch };
    emit();
  },
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useSofia() {
  return useSyncExternalStore(sofiaStore.subscribe, sofiaStore.get, sofiaStore.get);
}
