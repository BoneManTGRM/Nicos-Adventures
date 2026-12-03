import "./starfall-entry.css";

export function AppleHollowEntry({ es }: { es: boolean }) {
  return (
    <article className="starfall-entry apple-hollow-entry" aria-labelledby="apple-hollow-title">
      <img className="starfall-entry__coast" src="/games/apple-hollow/assets/home.webp" alt="" width="1800" height="817" loading="lazy" />
      <div className="starfall-entry__copy">
        <h2 id="apple-hollow-title">Apple Hollow</h2>
        <p>{es
          ? "Rescata a tres dragoncitos con el tercer ojo de tu dragón. Guíalos hasta la aldea y gana una medalla para tu casa del árbol."
          : "Find three lost hatchlings with your dragon’s third eye. Lead them back to the village and win a medal for your treehouse."}</p>
        <div className="apple-hollow-actions">
          <a href="/games/apple-hollow/?play=wildwood" data-testid="open-apple-hollow">{es ? "Jugar en el bosque" : "Play Wildwood"}</a>
          <a href="/games/apple-hollow/?play=lantern-rescue">{es ? "Rescatar dragoncitos" : "Rescue the hatchlings"}</a>
        </div>
      </div>
    </article>
  );
}
