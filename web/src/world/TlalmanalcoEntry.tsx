import "./starfall-entry.css";

export function TlalmanalcoEntry({ es }: { es: boolean }) {
  return (
    <article className="starfall-entry tlalmanalco-entry" aria-labelledby="tlalmanalco-title">
      <img className="starfall-entry__coast" src="/games/tlalmanalco/cover.webp" width="960" height="540" alt="" />
      <div className="starfall-entry__copy">
        <h2 id="tlalmanalco-title">Tlalmanalco</h2>
        <p>{es
          ? "Juega como El Rayo. Busca cinco flores, entra a la iglesia de San Luis Obispo y mira la erupción del Popocatépetl."
          : "Play as El Rayo, the masked luchador. Find five flowers, step inside San Luis Obispo church and watch Popocatépetl erupt."}</p>
        <a data-testid="open-tlalmanalco" href={es ? "/games/tlalmanalco/?lang=es-MX" : "/games/tlalmanalco/?lang=en"}>
          {es ? "Explorar Tlalmanalco" : "Explore Tlalmanalco"}
        </a>
      </div>
    </article>
  );
}
