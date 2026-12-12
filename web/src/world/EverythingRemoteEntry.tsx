import "./starfall-entry.css";

export const remoteTitles = { title: "The Everything Remote", spanish: "El control de todo" };

export function EverythingRemoteEntry({ es }: { es: boolean }) {
  const title = es ? remoteTitles.spanish : remoteTitles.title;
  return (
    <article className="starfall-entry everything-remote-entry" aria-labelledby="everything-remote-title">
      <img className="starfall-entry__coast" src="/games/everything-remote/cover.webp" width="960" height="540" alt="" loading="lazy" />
      <div className="starfall-entry__copy">
        <h2 id="everything-remote-title">{title}</h2>
        <p>{es
          ? "Juega básquet en 3D. Pasa el balón, cambia de jugador y rebobina para probar otra jugada. Explora los siete canales."
          : "Play streetball in 3D. Pass to switch players, rewind time and try a different move. Explore all seven channels."}</p>
        <a data-testid="open-everything-remote" href={es ? "/games/everything-remote/?lang=es-MX" : "/games/everything-remote/?lang=en"}>
          {es ? "Jugar" : "Play"} {title}
        </a>
      </div>
    </article>
  );
}
