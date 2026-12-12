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
          ? "Controla a personas reales con el dedo. Congela un pase, rebobina un giro en patineta o dirige a todos en la plaza."
          : "Move real performers with your finger. Freeze a pass, rewind a skateboard flip or direct the whole plaza."}</p>
        <a data-testid="open-everything-remote" href={es ? "/games/everything-remote/?lang=es-MX" : "/games/everything-remote/?lang=en"}>
          {es ? "Jugar" : "Play"} {title}
        </a>
      </div>
    </article>
  );
}
