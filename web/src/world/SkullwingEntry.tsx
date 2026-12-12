import "./starfall-entry.css";

export function SkullwingEntry({ es }: { es: boolean }) {
  return (
    <article className="starfall-entry skullwing-entry" aria-labelledby="skullwing-title">
      <img className="starfall-entry__coast" src="/games/skullwing/poster.webp" alt="" width="500" height="281" loading="lazy" />
      <div className="starfall-entry__copy">
        <h2 id="skullwing-title">Skullwing</h2>
        <p>{es
          ? "¡Elige entre seis monstruos! Cinderjaw, Frostfang y Voidveil se unen a Skullwing, Nacho y el Hombre de Jengibre. Usa sus superpoderes para derribar torres y vencer a los titanes."
          : "Pick from six monsters! Cinderjaw, Frostfang and Voidveil join Skullwing, Nacho and the Gingerbread Man. Unleash their superpowers to topple towers and take down titans."}</p>
        <a data-testid="open-skullwing" href={es ? "/games/skullwing/?lang=es-MX" : "/games/skullwing/?lang=en"}>
          {es ? "Jugar Skullwing" : "Play Skullwing"}
        </a>
      </div>
    </article>
  );
}
