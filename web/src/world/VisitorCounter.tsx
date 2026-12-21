import { useEffect, useState } from "react";
import type { Language } from "../types";

const COUNTED_KEY = "nicos-world-visitor-counted-v1";
let visitorRequest: Promise<number> | null = null;

async function requestVisitorCount(): Promise<number> {
  const shouldCount = localStorage.getItem(COUNTED_KEY) !== "yes";
  const response = await fetch("/api/visits", {
    method: "POST", credentials: "omit",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({count:shouldCount}),
  });
  if (!response.ok) throw new Error("Visitor count unavailable");
  const {total} = await response.json();
  if (!Number.isSafeInteger(total) || total < 0) throw new Error("Invalid visitor count");
  if (shouldCount) localStorage.setItem(COUNTED_KEY, "yes");
  return total;
}

export function VisitorCounter({ language }: { language: Language }) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const isProduction = ["nicos-world.com", "www.nicos-world.com"].includes(window.location.hostname);
    if (!isProduction) return;
    let active = true;
    visitorRequest ??= requestVisitorCount();
    visitorRequest.then(value => { if (active) setCount(value); }).catch(() => {
      if (active) setCount(null);
    });
    return () => { active = false; };
  }, []);

  const copy = language === "es-MX"
    ? { label: "exploradores han visitado este mundo", private: "Solo contamos este navegador una vez. No guardamos datos personales." }
    : { label: "explorers have visited this world", private: "This browser is counted once. No personal data is stored." };

  return (
    <div className="visitor-counter" aria-label={count === null ? copy.private : `${count.toLocaleString()} ${copy.label}`}>
      <span aria-hidden="true">🚀</span>
      <div hidden={count === null}>
        <strong>{count?.toLocaleString()}</strong>
        <span>{copy.label}</span>
      </div>
      <small>🔒 {copy.private}</small>
    </div>
  );
}
