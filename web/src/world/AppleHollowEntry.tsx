import "./starfall-entry.css";

export function AppleHollowEntry({ es }: { es: boolean }) {
  return (
    <article className="starfall-entry apple-hollow-entry" aria-labelledby="apple-hollow-title">
      <img className="starfall-entry__coast" src="/games/apple-hollow/assets/home.webp" alt="" width="1800" height="817" loading="lazy" />
      <div className="starfall-entry__copy">
        <h2 id="apple-hollow-title">Apple Hollow</h2>
        <p>{es
          ? "Vuela por el bosque con el dragón de Nico, visita su casa en el árbol y conoce a los dragones de la aldea."
          : "Fly through Wildwood with Nico’s dragon, visit his treehouse, and meet the dragons of Apple Hollow."}</p>
        <a href="/games/apple-hollow/?play=wildwood" data-testid="open-apple-hollow">{es ? "Jugar en el bosque" : "Play Wildwood"}</a>
      </div>
    </article>
  );
}
