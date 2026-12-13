import "./starfall-entry.css";

export const nicoVolcanCupTitle = {
  en: "Nico’s Volcán Cup",
  "es-MX": "Copa Volcán de Nico",
};

export function nicoVolcanCupUrl(es: boolean) {
  return es ? "/games/nico-volcan-cup/?lang=es-MX" : "/games/nico-volcan-cup/?lang=en";
}

export function NicoVolcanCupEntry({ es }: { es: boolean }) {
  const title = nicoVolcanCupTitle[es ? "es-MX" : "en"];
  return (
    <article className="starfall-entry" aria-labelledby="nico-volcan-cup-title">
      <img className="starfall-entry__coast" src="/games/nico-volcan-cup/art/cover.webp" alt="" width="560" height="340" loading="lazy" />
      <div className="starfall-entry__copy">
        <h2 id="nico-volcan-cup-title">{title}</h2>
        <p>{es ? "Elige a tu peleador y resuelve operaciones. Cada acierto lanza un golpe y carga tu ataque especial." : "Pick a fighter and solve math problems. Each correct answer lands a hit and charges your special move."}</p>
        <a data-testid="open-nico-volcan-cup" href={nicoVolcanCupUrl(es)}>
          {es ? "Jugar" : "Play"} {title}
        </a>
      </div>
    </article>
  );
}
