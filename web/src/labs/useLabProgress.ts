import {createContext, useContext, useState} from "react";
import {useOptionalAppStore} from "../app/AppStoreContext";
import {normalizeLabProgress, type LabProgress} from "./labProgress";

// A class seat never opens the independent learner's collections. An
// independent tab can recover from reload without accessing any family save.
export const IndependentPractice = createContext(false);
const tabKey = "nico-school/independent/collections-v1";
function recover(): LabProgress {
  try { return normalizeLabProgress(JSON.parse(sessionStorage.getItem(tabKey) || "null")) ?? {}; }
  catch { return {}; }
}
export function clearTabPractice() {
  try { sessionStorage.removeItem(tabKey); return true; }
  catch { return false; }
}
export function useLabProgress() {
  const app = useOptionalAppStore();
  const independent = useContext(IndependentPractice) && !app;
  const [session, setSession] = useState<LabProgress>(() => independent ? recover() : {});
  function keep(patch: LabProgress) {
    if (!app) {
      const next = { ...session, ...patch };
      setSession(next);
      if (independent) {
        try { sessionStorage.setItem(tabKey, JSON.stringify(next)); }
        catch { clearTabPractice(); }
      }
      return;
    }
    app.commitProfile(current => ({
      ...current,
      labProgress: { ...current.labProgress, ...patch },
    }));
  }
  return {
    progress: app ? app.profile.labProgress ?? {} : session,
    saved: !!app && app.saveState.status !== "error",
    keep,
  };
}
