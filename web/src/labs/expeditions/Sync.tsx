import { useState } from "react";
import { useAppStore } from "../../app/AppStoreContext";
import { local } from "../../school/course";
import {
  snapshot,
  decode,
  combine,
  makeKey,
  channel,
  exchange,
  type Packet,
} from "./exchange";
export function Sync({ es }: { es: boolean }) {
  const t = (x: string) => local(x, es);
  const { profile, commitProfile } = useAppStore();
  const [busy, B] = useState(false),
    [message, M] = useState(""),
    [code, K] = useState(""),
    [preview, P] = useState<Packet>(),
    [version, V] = useState(0),
    [remove, D] = useState(false),
    [show, S] = useState(false);
  const current = snapshot(profile);
  const packet = () =>
    new File([JSON.stringify(current)], "Nico-Progress.json", {
      type: "application/json",
    });
  function merge(incoming: Packet) {
    commitProfile((p) =>
      p.id === profile.id ? { ...p, ...combine(p, incoming) } : p,
    );
  }
  async function run(task: () => Promise<void>) {
    if (busy) return;
    B(true);
    M("");
    try {
      await task();
    } catch (err) {
      const reason = (err as Error).message;
      M(
        t(
          reason === "409"
            ? "Progress changed on another device. Preview again.~Hubo cambios en otro dispositivo. Revisa otra vez."
            : reason === "404"
              ? "Code missing or expired. Check the code or create a new copy.~Código inexistente o vencido. Verifica el código o crea otra copia."
              : reason === "size"
                ? "Too large. Use a progress file.~Copia muy grande. Usa el archivo."
                : reason === "429"
                  ? "Try again in a minute.~Inténtalo en un minuto."
                  : "Unable to finish. Check the file, code or connection. Your local data is safe.~No se pudo terminar. Verifica archivo, código o conexión. Tus datos locales siguen aquí.",
        ),
      );
    } finally {
      B(false);
    }
  }
  function clear() {
    K("");
    V(0);
    D(false);
    P(undefined);
    S(false);
    M("");
  }
  const summary = (p: Packet) =>
    [
      Object.keys(p.journal.records).length + " " + t("projects~proyectos"),
      p.journal.missions.length + " " + t("story answers~respuestas"),
      Object.keys(p.daily?.checks ?? {}).length +
        " " +
        t("lesson checks~pruebas"),
      t("Town year~Año del pueblo") + " " + (p.journal.city?.turns.length || 0),
    ].join(" · ");
  const a = current.journal.city,
    b = preview?.journal.city;
  const conflict =
    a?.turns.length &&
    b?.turns.length &&
    (a.region !== b.region ||
      a.turns.some((x, i) => i < b.turns.length && x !== b.turns[i]));
  return (
    <section className="sync">
      <h2>
        {t("Move learning progress~Lleva tu progreso")} · {profile.playerName}
      </h2>
      <p>{summary(current)}</p>
      <p>
        {t(
          "With an adult, use one private code per learner. Share only with trusted family. Anyone with it can read, change or delete the synced copy. Names, notebook text, assignments and tutor questions stay here.~Con un adulto, usa un código privado por estudiante. Compártelo solo con familia de confianza. Quien lo tenga puede leer, cambiar o borrar la copia. Nombres, notas, tareas y preguntas al tutor se quedan aquí.",
        )}
      </p>
      <h3>{t("1 · First device~1 · Primer dispositivo")}</h3>
      <p>
        {t(
          "Create an encrypted copy on Nico’s World. It expires 14 days after the last save. Keep the code privately. Sync is manual.~Crea una copia cifrada en El Mundo de Nico. Vence 14 días después del último guardado. Guarda el código en privado. La sincronización es manual.",
        )}
      </p>
      <button
        className="xp-primary"
        disabled={busy || !!code}
        onClick={() =>
          run(async () => {
            const k = makeKey(),
              ch = await channel(k),
              response = await exchange(
                ch.id,
                "save",
                0,
                await ch.seal(current),
              );
            K(k);
            V(response.version);
            S(true);
            M(
              t(
                "Copy ready. Save your code before leaving.~Copia lista. Guarda el código antes de salir.",
              ),
            );
          })
        }
      >
        {t("Create private copy~Crear copia privada")}
      </button>
      <h3>{t("2 · On either device~2 · En cualquier dispositivo")}</h3>
      <label>
        {t("Private code~Código privado")}
        <input
          value={code}
          disabled={busy}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          type={show ? "text" : "password"}
          maxLength={48}
          onChange={(ev) => {
            K(ev.target.value.trim());
            P(undefined);
            D(false);
            V(0);
            M("");
          }}
        />
      </label>
      <button onClick={() => S(!show)}>
        {show ? t("Hide~Ocultar") : t("Show~Mostrar")}
      </button>
      {code && (
        <>
          <button
            disabled={busy}
            onClick={() =>
              run(async () => {
                await navigator.clipboard.writeText(code);
                M(t("Copied~Copiado"));
              })
            }
          >
            {t("Copy code~Copiar código")}
          </button>
          <button disabled={busy} onClick={clear}>
            {t("Clear code~Limpiar código")}
          </button>
        </>
      )}
      <button
        disabled={busy || code.length !== 43}
        onClick={() =>
          run(async () => {
            P(undefined);
            D(false);
            const ch = await channel(code),
              response = await exchange(ch.id, "load", 0);
            P(await ch.open(response.payload));
            V(response.version);
          })
        }
      >
        {t("Preview sync~Vista previa")}
      </button>
      {preview && (
        <article className="xp-hint">
          <b>{t("Incoming~Entrante")}</b>
          <p>{summary(preview)}</p>
          <p>
            {t(
              "Combine completed work and use the latest check for each skill. Ties keep this device’s result. After syncing, preview again on the other device.~Combina el trabajo y usa la última prueba por habilidad. En empate se conserva el resultado local. Después, sincroniza de nuevo en el otro dispositivo.",
            )}
          </p>
          {!!conflict && (
            <p>
              {t(
                "Towns diverged. Each device keeps its own town. Only learning records will merge.~Los pueblos son diferentes. Cada dispositivo conserva el suyo. Solo se combinará el aprendizaje.",
              )}
            </p>
          )}
          <button
            className="xp-primary"
            disabled={busy}
            onClick={() =>
              run(async () => {
                if (version) {
                  const combined = snapshot(combine(profile, preview));
                  if (conflict) combined.journal.city = b;
                  const ch = await channel(code);
                  const res = await exchange(
                    ch.id,
                    "save",
                    version,
                    await ch.seal(combined),
                  );
                  V(res.version);
                }
                merge(preview);
                P(undefined);
                M(
                  t(
                    "Merged. Check the museum and weekly plan.~Listo. Revisa el museo y el plan semanal.",
                  ),
                );
              })
            }
          >
            {version
              ? t("Merge & sync~Combinar y sincronizar")
              : t("Merge file~Combinar archivo")}
          </button>
          <button disabled={busy} onClick={() => P(undefined)}>
            {t("Cancel~Cancelar")}
          </button>
        </article>
      )}
      <p role="status">{busy ? "…" : message}</p>
      {version > 0 && (
        <button
          disabled={busy}
          onClick={() => {
            if (!remove) {
              D(true);
              return;
            }
            run(async () => {
              await exchange((await channel(code)).id, "remove", version);
              clear();
              M(
                t(
                  "Server copy deleted. Local progress kept.~Copia del servidor eliminada. Se conserva el progreso local.",
                ),
              );
            });
          }}
        >
          {remove
            ? t("Confirm deletion~Confirmar eliminación")
            : t("Delete server copy~Borrar copia del servidor")}
        </button>
      )}
      {remove && (
        <button disabled={busy} onClick={() => D(false)}>
          {t("Cancel~Cancelar")}
        </button>
      )}
      <hr />
      <h3>{t("Offline file~Archivo sin conexión")}</h3>
      <p>
        {t(
          "The file contains progress in plain text. Store it privately. On iPhone use Share → Save to Files.~El archivo contiene el progreso en texto legible. Guárdalo en privado. En iPhone usa Compartir → Guardar en Archivos.",
        )}
      </p>
      <button
        onClick={() => {
          const f = packet(),
            url = URL.createObjectURL(f),
            a = document.createElement("a");
          a.href = url;
          a.download = f.name;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 30000);
        }}
      >
        {t("Download~Descargar")}
      </button>
      {navigator.canShare?.({ files: [packet()] }) && (
        <button
          disabled={busy}
          onClick={() => run(() => navigator.share({ files: [packet()] }))}
        >
          {t("Share~Compartir")}
        </button>
      )}
      <label>
        {t("Preview file~Revisar archivo")}
        <input
          type="file"
          disabled={busy}
          accept=".json,application/json"
          onChange={(ev) => {
            const f = ev.target.files?.[0];
            ev.target.value = "";
            if (!f) return;
            clear();
            run(async () => {
              if (f.size > 200000) throw Error("size");
              P(decode(await f.text()));
            });
          }}
        />
      </label>
    </section>
  );
}
