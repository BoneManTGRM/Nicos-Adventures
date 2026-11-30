import "./starfall-entry.css";

export function SkullwingEntry({ es }: { es: boolean }) {
  return (
    <article className="starfall-entry skullwing-entry" aria-labelledby="skullwing-title">
      <img className="starfall-entry__coast" src="/games/skullwing/poster.webp" alt="" width="500" height="281" loading="lazy" />
      <div className="starfall-entry__copy">
        <h2 id="skullwing-title">Skullwing</h2>
        <p>{es ? "Elige a Skullwing, a Nacho o al Hombre de Jengibre. Trepa hasta una ventana iluminada, abre un hueco de un golpe y saca a quien esté adentro. Desde la pared también puedes atrapar aviones al vuelo." : "Choose Skullwing, Nacho, or the Gingerbread Man. Climb to a lit window, punch a hole, and pull someone out. You can catch a passing plane from the wall, too."}</p>
        <a data-testid="open-skullwing" href={es ? "/games/skullwing/?lang=es-MX" : "/games/skullwing/?lang=en"}>
          {es ? "Jugar Skullwing" : "Play Skullwing"}
        </a>
      </div>
    </article>
  );
}
