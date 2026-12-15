import { loadLocalStore, saveLocalStore, switchedProfile, touchProfile } from "../storage";
import { legacyLabKeys, normalizeLabProgress, type LabProgress } from "./labProgress";

type Kind = keyof LabProgress;

function legacy(kind: Kind) {
  try {
    const raw = localStorage.getItem(legacyLabKeys[kind]);
    if (!raw) return;
    const progress = normalizeLabProgress({ [kind]: JSON.parse(raw) });
    if (progress) return { raw, progress };
  } catch { /* Leave inaccessible or damaged collections untouched. */ }
}

export function unassignedCollections(): Kind[] {
  return (Object.keys(legacyLabKeys) as Kind[]).filter(kind => legacy(kind));
}

// Only a confirmed action in Settings can move an old, shared collection.
// Re-check both records after the confirmation and preserve the source on error.
export function assignCollection(kind: Kind, owner: string): boolean {
  const source = legacy(kind);
  if (!source) return false;
  const store = loadLocalStore();
  const profile = store.profiles.find(p => p.id === owner);
  if (!profile || store.activeProfileId !== owner || profile.labProgress?.[kind]) return false;
  const updated = touchProfile({
    ...profile,
    labProgress: { ...profile.labProgress, ...source.progress },
  });
  const profiles = store.profiles.map(p => p === profile ? updated : p);
  if (switchedProfile(owner) || !saveLocalStore({ ...store, profiles })) return false;
  try {
    const saved = loadLocalStore().profiles.find(p => p.id === owner);
    if (JSON.stringify(saved?.labProgress?.[kind]) !== JSON.stringify(source.progress[kind])) return false;
    const key = legacyLabKeys[kind];
    if (localStorage.getItem(key) !== source.raw) return false;
    localStorage.removeItem(key);
    return true;
  } catch { return false; }
}
