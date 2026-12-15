import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import {
  loadLocalStore,
  STORAGE_KEY,
  normalizeStore,
  PROFILE_EVENT,
  saveLocalStore,
  switchedProfile,
  touchProfile,
  type ProfileEventDetail,
} from "../storage";
import type { LocalProfile, LocalSaveStore } from "../types";

export type SaveState = {
  status: "idle" | "saved" | "error";
  lastSavedAt: string | null;
  message: string | null;
};

export type AppStoreContextValue = {
  store: LocalSaveStore;
  profile: LocalProfile;
  setStore: Dispatch<SetStateAction<LocalSaveStore>>;
  updateProfile: (profile: LocalProfile) => void;
  commitProfile: (mutate: (profile: LocalProfile) => LocalProfile) => void;
  refreshStore: () => void;
  saveState: SaveState;
};

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export function getActiveProfile(store: LocalSaveStore): LocalProfile {
  return store.profiles.find((profile) => profile.id === store.activeProfileId) ?? store.profiles[0];
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [store, setStoreState] = useState<LocalSaveStore>(() => {
    const initial = loadLocalStore();
    if (typeof window === "undefined") return initial;
    let requested = new URLSearchParams(window.location.search).get("lang");
    if (!requested) {
      // A child may have started on a standalone game's link before their first visit here.
      try {
        if (!localStorage.getItem(STORAGE_KEY)) requested = localStorage.getItem("nicos-world-guest-language");
      } catch { /* Continue with the in-memory selection. */ }
    }
    if (requested === "es") requested = "es-MX";
    if (requested === "es-MX" || requested === "en") getActiveProfile(initial).language = requested;
    return initial;
  });
  const [saveState, setSaveState] = useState<SaveState>({
    status: "idle",
    lastSavedAt: null,
    message: null,
  });

  const setStore = useCallback<Dispatch<SetStateAction<LocalSaveStore>>>((action) => {
    setStoreState(current => {
      const next = typeof action === "function" ? action(current) : action;
      return current === next ? current : normalizeStore(next);
    });
  }, []);

  const persistedOwner = useRef(store.activeProfileId);
  const receiveStore = useCallback((latest: LocalSaveStore) => {
    persistedOwner.current = latest.activeProfileId;
    setStoreState(latest);
  }, []);
  const refreshStore = useCallback(() => receiveStore(loadLocalStore()), [receiveStore]);

  useEffect(() => {
    const switched = switchedProfile(persistedOwner.current);
    if (switched) {
      receiveStore(switched);
      return;
    }
    const saved = saveLocalStore(store, "app");
    if (saved) persistedOwner.current = store.activeProfileId;
    setSaveState(saved
      ? { status: "saved", lastSavedAt: new Date().toISOString(), message: null }
      : {
          status: "error",
          lastSavedAt: null,
          message: "Nico's World could not save this change in the browser.",
        });
  }, [store, receiveStore]);

  useEffect(() => {
    const synchronize = (event: Event) => {
      if (event.type === "storage") {
        refreshStore();
        return;
      }
      const detail = event instanceof CustomEvent
        ? event.detail as ProfileEventDetail | undefined
        : undefined;
      if (!detail || detail.source === "app") return;
      receiveStore(normalizeStore(detail.store));
    };

    // A restored arcade tab can still have the language from before the trip.
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) refreshStore();
    };
    window.addEventListener("pageshow", restore);
    window.addEventListener("storage", synchronize);
    window.addEventListener(PROFILE_EVENT, synchronize);
    return () => {
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("storage", synchronize);
      window.removeEventListener(PROFILE_EVENT, synchronize);
    };
  }, [refreshStore, receiveStore]);

  const profile = useMemo(() => getActiveProfile(store), [store]);

  const updateProfile = useCallback((nextProfile: LocalProfile) => {
    setStore((current) => current.activeProfileId !== nextProfile.id ? current : ({
      ...current,
      profiles: current.profiles.map((profile) => profile.id === current.activeProfileId
        ? touchProfile(nextProfile)
        : profile),
    }));
  }, [setStore]);

  const commitProfile = useCallback((mutate: (profile: LocalProfile) => LocalProfile) => {
    setStore((current) => {
      // Late events from a previous player must never run against a new one.
      if (current.activeProfileId !== profile.id) return current;
      const active = getActiveProfile(current);
      const nextProfile = touchProfile(mutate(active));
      return {
        ...current,
        profiles: current.profiles.map((profile) => profile.id === current.activeProfileId
          ? nextProfile
          : profile),
      };
    });
  }, [setStore, profile.id]);

  const value = useMemo<AppStoreContextValue>(() => ({
    store,
    profile,
    setStore,
    updateProfile,
    commitProfile,
    refreshStore,
    saveState,
  }), [commitProfile, profile, refreshStore, saveState, setStore, store, updateProfile]);

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useOptionalAppStore() {
  return useContext(AppStoreContext);
}

export function useAppStore(): AppStoreContextValue {
  const value = useContext(AppStoreContext);
  if (!value) throw new Error("useAppStore must be used inside AppStoreProvider");
  return value;
}

// Standalone classrooms never initialize, write or migrate a family profile.
export function useSpeechSetting(){ return useContext(AppStoreContext)?.profile.nico.speechEnabled ?? true; }
