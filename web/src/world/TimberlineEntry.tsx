import "./starfall-entry.css";

export const safariTitle = {
  en: "Wildlife Photo Safari",
  "es-MX": "Safari fotográfico",
};

export function TimberlineEntry({ es }: { es: boolean }) {
  const title = safariTitle[es ? "es-MX" : "en"];
  return (
    <article className="starfall-entry timberline-entry" aria-labelledby="timberline-title">
      <img className="starfall-entry__coast" src="/games/timberline-hunt/assets/trails/tusk.webp" alt="" loading="lazy" width="1086" height="360" />
      <div className="starfall-entry__copy">
        <h2 id="timberline-title">{title}</h2>
        <p>{es
          ? "Sigue las pistas, encuentra a los animales y llena tu álbum de fotos. ¿Podrás descubrir al oso secreto?"
          : "Follow the clues, spot the animals and fill your photo album. Can you find the secret bear?"}</p>
        <a href={es ? "/games/timberline-hunt/?lang=es-MX" : "/games/timberline-hunt/?lang=en"} data-testid="open-timberline-hunt">
          {es ? "Jugar" : "Play"} {title}
        </a>
      </div>
    </article>
  );
}
