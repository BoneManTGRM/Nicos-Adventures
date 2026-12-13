import "./starfall-entry.css";

export function SkullwingEntry({ es }: { es: boolean }) {
  return (
    <article className="starfall-entry skullwing-entry" aria-labelledby="skullwing-title">
      <img className="starfall-entry__coast" src="/games/skullwing/poster.webp" alt="" width="500" height="281" loading="lazy" />
      <div className="starfall-entry__copy">
        <h2 id="skullwing-title">Skullwing</h2>
        <p>{es
          ? "¡Elige entre nueve luchadores! Invoca el escudo de Axel, desata el torbellino de Crocwing o juega con Pip y su chihuahua Churro para derribar torres y vencer a los titanes."
          : "Choose from nine fighters! Summon Axel’s shield, stir up a tornado with Crocwing, or play as Pip and send his Chihuahua Churro bouncing through towers and titans."}</p>
        <a data-testid="open-skullwing" href={es ? "/games/skullwing/?lang=es-MX" : "/games/skullwing/?lang=en"}>
          {es ? "Jugar Skullwing" : "Play Skullwing"}
        </a>
      </div>
    </article>
  );
}
