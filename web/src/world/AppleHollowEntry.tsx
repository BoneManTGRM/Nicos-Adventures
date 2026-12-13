import "./starfall-entry.css";

export function AppleHollowEntry({ es }: { es: boolean }) {
  return (
    <article className="starfall-entry apple-hollow-entry" aria-labelledby="apple-hollow-title">
      <img className="starfall-entry__coast" src="/games/apple-hollow/assets/home.webp" alt="" width="1800" height="817" loading="lazy" />
      <div className="starfall-entry__copy">
        <h2 id="apple-hollow-title">{es ? "Valle Manzana" : "Apple Hollow"}</h2>
        <p>{es
          ? "Rescata a tres dragoncitos con el tercer ojo de tu dragón. Guíalos hasta la aldea y gana una medalla para tu casa del árbol."
          : "Find three lost hatchlings with your dragon’s third eye. Lead them back to the village and win a medal for your treehouse."}</p>
        <a href={es ? "/games/apple-hollow/?play=wildwood&lang=es-MX" : "/games/apple-hollow/?play=wildwood&lang=en"} data-testid="open-apple-hollow">{es ? "Jugar en el Bosque Mágico" : "Play Wildwood"}</a>
      </div>
    </article>
  );
}
