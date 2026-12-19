import { assignCollection, unassignedCollections } from "../labs/legacyLabProgress";
import { lazy, Suspense } from "react";
import { learningLabEnabled } from "../learning/enabled";
const LearningParent = lazy(() => import("../learning/LearningLab").then(m => ({ default: m.LearningParent })));
import { useEffect, useMemo, useRef, useState } from "react";
import { createProfile, exportProfile, importProfile } from "../storage";
import type { Language, LocalProfile, LocalSaveStore } from "../types";
import type { Announce, UpdateProfile } from "./common";
import { WorldIcon } from "./WorldIcon";
import { clearArcadeFavorites } from "./ArcadeFavorites";
import "./settings-ui.css";

const glyphs = {
  profile: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2z",
  disk: "M4 3h12l5 5v13H3V3h1Zm3 0v7h9V3M7 21v-7h10v7",
  privacy: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6",
  trash: "M3 6h18M9 5V3h6v2M6 6l1 15h10l1-15m-8 4v7m4-7v7",
  backup: "M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5",
  restore: "M4 15v5h16v-5M12 15V3M7 8l5-5 5 5",
};

function SettingsIcon({ name }: { name: keyof typeof glyphs }) {
  return (
    <svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={glyphs[name]} />
    </svg>
  );
}

function formatBytes(value: number): string {
  if (value < 1024) return `${value} B`;
  if (value < 1024 ** 2) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / 1024 ** 2).toFixed(1)} MB`;
}

export function Settings({
  store,
  profile,
  setStore,
  update,
  announce,
}: {
  store: LocalSaveStore;
  profile: LocalProfile;
  setStore: (store: LocalSaveStore) => void;
  update: UpdateProfile;
  announce: Announce;
}) {
  const language = profile.language;
  const es = language === "es-MX";
  const unassigned = useMemo(unassignedCollections, [store]);
  const collections = {
    creatures: es ? "Cartas de criaturas" : "Creature cards",
    stickers: es ? "Estampas de química" : "Chemistry stickers",
    discoveries: es ? "Descubrimientos de agujeros negros" : "Black hole discoveries",
  };
  const [newName, setNewName] = useState("");
  const [renameValue, setRenameValue] = useState(profile.playerName);
  const [status, setStatus] = useState("");
  const [storageEstimate, setStorageEstimate] = useState<{ usage?: number; quota?: number }>({});
  const fileInput = useRef<HTMLInputElement>(null);
  const localBytes = useMemo(() => new TextEncoder().encode(JSON.stringify(store)).byteLength, [store]);

  useEffect(() => setRenameValue(profile.playerName), [profile.id, profile.playerName]);
  useEffect(() => {
    if (!("storage" in navigator) || typeof navigator.storage.estimate !== "function") return;
    void navigator.storage.estimate().then((estimate) => setStorageEstimate({ usage: estimate.usage, quota: estimate.quota })).catch(() => undefined);
  }, [store]);

  const download = () => {
    const backedUpAt = new Date().toISOString();
    const backedUpProfile = { ...profile, lastBackupAt: backedUpAt };
    const blob = new Blob([exportProfile(backedUpProfile)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `nicos-world-${profile.playerName.replace(/[^a-z0-9-]+/gi, "-").toLowerCase() || "profile"}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    update(backedUpProfile);
    setStatus(language === "es-MX" ? "Respaldo descargado." : "Backup downloaded.");
    announce(language === "es-MX" ? "Respaldo descargado." : "Backup downloaded.");
  };

  const profilesFull = store.profiles.length >= 12;
  const capacityMessage = language === "es-MX"
    ? "Ya tienes 12 perfiles. Para agregar uno o restaurar una copia, libera un espacio primero."
    : "All 12 profile slots are in use. Free a slot before adding a profile or restoring a copy.";

  const addProfile = () => {
    if (!newName.trim() || profilesFull) return;
    const next = createProfile(newName, language);
    setStore({ ...store, activeProfileId: next.id, profiles: [...store.profiles, next] });
    setNewName("");
    setStatus(language === "es-MX" ? "Perfil agregado." : "Profile added.");
    announce(language === "es-MX" ? `${next.playerName}: perfil agregado.` : `${next.playerName}: profile added.`);
  };

  const rename = () => {
    const clean = renameValue.trim().slice(0, 24);
    if (!clean || clean === profile.playerName) return;
    update({ ...profile, playerName: clean });
    setStatus(language === "es-MX" ? "Perfil renombrado." : "Profile renamed.");
    announce(language === "es-MX" ? `Perfil renombrado a ${clean}.` : `Profile renamed to ${clean}.`);
  };

  const deleteProfile = () => {
    if (store.profiles.length <= 1) {
      setStatus(language === "es-MX" ? "Debe quedar al menos un perfil." : "At least one profile must remain.");
      return;
    }
    if (!window.confirm(language === "es-MX" ? `¿Eliminar el perfil de ${profile.playerName}?` : `Delete ${profile.playerName}'s profile?`)) return;
    clearArcadeFavorites(profile.id);
    const profiles = store.profiles.filter((item) => item.id !== profile.id);
    const next = profiles[0];
    setStore({ ...store, profiles, activeProfileId: next.id });
    setStatus(language === "es-MX" ? "Perfil eliminado." : "Profile deleted.");
    announce(language === "es-MX" ? "Perfil eliminado." : "Profile deleted.");
  };

  const restore = async (file: File) => {
    if (profilesFull) return;
    try {
      const imported = importProfile(await file.text());
      setStore({ ...store, activeProfileId: imported.id, profiles: [...store.profiles, imported] });
      setStatus(language === "es-MX" ? "Perfil restaurado correctamente." : "Profile restored successfully.");
      announce(language === "es-MX" ? "Perfil restaurado correctamente." : "Profile restored successfully.");
    } catch {
      setStatus(language === "es-MX" ? "No se pudo restaurar ese archivo." : "That file could not be restored.");
      announce(language === "es-MX" ? "No se pudo restaurar ese archivo." : "That file could not be restored.");
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const privacyCards = [
    { emoji: "🔒", en: "Profiles stay in this browser.", es: "Los perfiles permanecen en este navegador." },
    { emoji: "🚫", en: "No accounts, ads, or analytics.", es: "Sin cuentas, anuncios ni analítica." },
    { emoji: "🎬", en: "Videos download locally and are not stored in the profile.", es: "Los videos se descargan localmente y no se guardan en el perfil." },
    { emoji: "📘", en: "Live classes share seat numbers, answers and hints with the teacher for up to two hours. Teachers can save a local copy.", es: "En clase en vivo se comparten el número de lugar, las respuestas y las pistas con el docente hasta dos horas. Puede guardar una copia local." },
    { emoji: "🧠", en: "Ask Nico uses a built-in local knowledge library.", es: "Pregúntale a Nico usa una biblioteca local integrada." },
  ];

  return (
    <div className="settings-system">
      <section className="settings-card settings-language" aria-labelledby="settings-language-heading">
        <header><span aria-hidden="true"><WorldIcon name="language" /></span><div><small>{language === "es-MX" ? "Presentación" : "Presentation"}</small><h2 id="settings-language-heading">{language === "es-MX" ? "Idioma" : "Language"}</h2></div></header>
        <label>
          {language === "es-MX" ? "Idioma de la interfaz" : "Interface language"}
          <select value={language} onChange={(event) => {
            const next = event.target.value as Language;
            update({ ...profile, language: next });
            announce(next === "es-MX" ? "Idioma cambiado." : "Language changed.");
          }}>
            <option value="en">{language==="en"?"English":"Inglés"}</option>
            <option value="es-MX">{language==="en"?"Spanish (Mexico)":"Español de México"}</option>
          </select>
        </label>
      </section>

      <section className="settings-card" aria-labelledby="settings-profile-heading">
        <header><span aria-hidden="true"><SettingsIcon name="profile" /></span><div><small>{store.profiles.length}/12</small><h2 id="settings-profile-heading">{language === "es-MX" ? "Perfiles locales" : "Local profiles"}</h2></div></header>
        <label>
          {language === "es-MX" ? "Perfil activo" : "Active profile"}
          <select value={profile.id} onChange={(event) => setStore({ ...store, activeProfileId: event.target.value })}>
            {store.profiles.map((item) => <option key={item.id} value={item.id}>{item.playerName}</option>)}
          </select>
        </label>
        <div className="settings-inline-form">
          <label>{language === "es-MX" ? "Cambiar nombre" : "Rename profile"}<input value={renameValue} maxLength={24} onChange={(event) => setRenameValue(event.target.value)} /></label>
          <button type="button" onClick={rename} disabled={!renameValue.trim() || renameValue.trim() === profile.playerName}>{language === "es-MX" ? "Guardar nombre" : "Save name"}</button>
        </div>
        <div className="settings-inline-form">
          <label>{language === "es-MX" ? "Nuevo amigo" : "New friend"}<input value={newName} maxLength={24} onChange={(event) => setNewName(event.target.value)} /></label>
          <button type="button" onClick={addProfile} disabled={profilesFull || !newName.trim()}>＋ {language === "es-MX" ? "Agregar perfil" : "Add profile"}</button>
        </div>
        {profilesFull && <p>{capacityMessage}</p>}
        <button type="button" className="danger" onClick={deleteProfile} disabled={store.profiles.length <= 1}><SettingsIcon name="trash" /> {language === "es-MX" ? "Eliminar perfil activo" : "Delete active profile"}</button>
      </section>

      <section className="settings-card settings-backup" aria-labelledby="settings-backup-heading">
        <header><span aria-hidden="true"><SettingsIcon name="disk" /></span><div><small>{formatBytes(localBytes)}</small><h2 id="settings-backup-heading">{language === "es-MX" ? "Respaldo y almacenamiento" : "Backup and storage"}</h2></div></header>
        <p>{language === "es-MX" ? "Descarga un respaldo antes de borrar datos del navegador o cambiar de dispositivo." : "Download a backup before clearing browser data or changing devices."}</p>
        <p><strong>{language === "es-MX" ? "Último respaldo" : "Last backup"}:</strong> {profile.lastBackupAt ? new Date(profile.lastBackupAt).toLocaleString(language === "es-MX" ? "es-MX" : "en-US") : (language === "es-MX" ? "Todavía no" : "Not yet")}</p>
        <div className="storage-meter">
          <div><span>{language === "es-MX" ? "Tamaño del perfil" : "Profile size"}</span><strong>{formatBytes(localBytes)}</strong></div>
          {storageEstimate.usage !== undefined && storageEstimate.quota !== undefined && <><progress aria-label={language === "es-MX" ? "Almacenamiento utilizado" : "Storage used"} max={storageEstimate.quota} value={storageEstimate.usage}>{storageEstimate.usage}/{storageEstimate.quota}</progress><small>{formatBytes(storageEstimate.usage)} / {formatBytes(storageEstimate.quota)}</small></>}
        </div>
        <div className="fw-action-row">
          <button type="button" onClick={download}><SettingsIcon name="backup" /> {language === "es-MX" ? "Descargar respaldo" : "Download backup"}</button>
          <button type="button" disabled={profilesFull} onClick={() => fileInput.current?.click()}><SettingsIcon name="restore" /> {language === "es-MX" ? "Restaurar respaldo" : "Restore backup"}</button>
        </div>
        <input hidden ref={fileInput} type="file" accept=".json,application/json" onChange={(event) => { const file = event.target.files?.[0]; if (file) void restore(file); }} />

        {unassigned.length > 0 && <>
          <h3>{es ? "Colecciones de Labs sin asignar" : "Unassigned Labs collections"}</h3>
          <p>{es
            ? `Antes se compartían en este navegador. Elige solo las de ${profile.playerName}. Si ya tiene una colección de ese tipo, cambia a un perfil que aún no tenga una.`
            : `These used to be shared in this browser. Choose only the collections belonging to ${profile.playerName}. If a collection is disabled, switch to a profile without one of that kind.`}</p>
          <div className="fw-action-row">
            {unassigned.map(kind => (
              <button key={kind} type="button" disabled={!!profile.labProgress?.[kind]} onClick={() => {
                if (!window.confirm(es
                  ? `¿Mover «${collections[kind]}» solo al perfil de ${profile.playerName} y quitar la copia compartida?`
                  : `Move “${collections[kind]}” to ${profile.playerName} alone and remove the shared copy?`)) return;
                const success = assignCollection(kind, profile.id);
                setStatus(success
                  ? (es ? "Colección guardada en el perfil." : "Collection saved to this profile.")
                  : (es ? "No se completó la transferencia. Revisa el perfil y el espacio disponible." : "Transfer incomplete. Check your profile and available storage."));
              }}>{collections[kind]}</button>
            ))}
          </div>
        </>}
      </section>

      {learningLabEnabled && <Suspense fallback={null}><LearningParent key={profile.id}/></Suspense>}

      <section className="settings-card settings-privacy-card" aria-labelledby="settings-privacy-heading">
        <header><span aria-hidden="true"><SettingsIcon name="privacy" /></span><div><small>{language === "es-MX" ? "Privacidad por diseño" : "Privacy by design"}</small><h2 id="settings-privacy-heading">{language === "es-MX" ? "Cómo se protegen los datos" : "How data is protected"}</h2></div></header>
        <div className="privacy-grid">
          {privacyCards.map((card) => <article key={card.en}><span aria-hidden="true">{card.emoji}</span><p>{language === "es-MX" ? card.es : card.en}</p></article>)}
        </div>
      </section>

      {status && <p className="settings-status" role="status">{status}</p>}
    </div>
  );
}
