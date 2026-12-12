import "./starfall-entry.css";

export function TlalmanalcoEntry({ es }: { es: boolean }) {
  return (
    <article className="starfall-entry tlalmanalco-entry" aria-labelledby="tlalmanalco-title">
      <img className="starfall-entry__coast" src="/games/tlalmanalco/cover.webp" width="960" height="540" alt="" />
      <div className="starfall-entry__copy">
        <h2 id="tlalmanalco-title">Tlalmanalco</h2>
        <p>{es
          ? "Busca cinco flores mágicas con Mariposa y mira al Popocatépetl hacer erupción junto al Iztaccíhuatl."
          : "Find five magical flowers with Mariposa the luchadora. Visit the lookout to see Popocatépetl erupt beside Iztaccíhuatl."}</p>
        <a data-testid="open-tlalmanalco" href={es ? "/games/tlalmanalco/?lang=es-MX" : "/games/tlalmanalco/?lang=en"}>
          {es ? "Explorar Tlalmanalco" : "Explore Tlalmanalco"}
        </a>
      </div>
    </article>
  );
}
