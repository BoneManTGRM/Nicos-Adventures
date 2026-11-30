import "./starfall-entry.css";

export function SkullwingEntry({ es }: { es: boolean }) {
  return (
    <article className="starfall-entry skullwing-entry" aria-labelledby="skullwing-title">
      <img className="starfall-entry__coast" src="/games/skullwing/poster.webp" alt="" width="500" height="281" loading="lazy" />
      <div className="starfall-entry__copy">
        <h2 id="skullwing-title">Skullwing</h2>
        <p>{es ? "Elige a Skullwing, a Nacho o al Hombre de Jengibre. Vuela sobre los techos con el monstruo de Navidad y cae de panza en nueve ciudades." : "Choose Skullwing, Nacho, or the Gingerbread Man. Take the Christmas monster over the rooftops and belly flop into any of nine cities."}</p>
        <a data-testid="open-skullwing" href={es ? "/games/skullwing/?lang=es-MX" : "/games/skullwing/?lang=en"}>
          {es ? "Jugar Skullwing" : "Play Skullwing"}
        </a>
      </div>
    </article>
  );
}
