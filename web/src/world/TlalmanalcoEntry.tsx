import "./starfall-entry.css";

export function TlalmanalcoEntry({ es }: { es: boolean }) {
  return (
    <article className="starfall-entry tlalmanalco-entry" aria-labelledby="tlalmanalco-title">
      <img className="starfall-entry__coast" src="/games/tlalmanalco/cover.webp" width="960" height="540" alt="" />
      <div className="starfall-entry__copy">
        <h2 id="tlalmanalco-title">Tlalmanalco</h2>
        <p>{es
          ? "Gana la Copa del Volcán con El Rayo, toca las campanas de San Luis Obispo y encuentra a Chispa. ¡Consigue seis medallas para la fiesta!"
          : "Win the Volcano Cup as El Rayo, ring the bells of San Luis Obispo and bring Chispa home. Earn six medals for the fiesta!"}</p>
        <a data-testid="open-tlalmanalco" href={es ? "/games/tlalmanalco/?lang=es-MX" : "/games/tlalmanalco/?lang=en"}>
          {es ? "Explorar Tlalmanalco" : "Explore Tlalmanalco"}
        </a>
      </div>
    </article>
  );
}
