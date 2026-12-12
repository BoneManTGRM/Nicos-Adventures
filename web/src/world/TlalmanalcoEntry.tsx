import "./starfall-entry.css";

export function TlalmanalcoEntry({ es }: { es: boolean }) {
  return (
    <article className="starfall-entry tlalmanalco-entry" aria-labelledby="tlalmanalco-title">
      <img className="starfall-entry__coast" src="/games/tlalmanalco/cover.webp" width="960" height="540" alt="" />
      <div className="starfall-entry__copy">
        <h2 id="tlalmanalco-title">Tlalmanalco</h2>
        <p>{es
          ? "Pilota un globo con El Rayo, descubre la gruta de cristal y toca las campanas de San Luis Obispo. ¡Seis medallas encienden la fiesta!"
          : "Fly a balloon as El Rayo, explore the crystal grotto and ring the bells of San Luis Obispo. Earn six medals for the fiesta!"}</p>
        <a data-testid="open-tlalmanalco" href={es ? "/games/tlalmanalco/?lang=es-MX" : "/games/tlalmanalco/?lang=en"}>
          {es ? "Explorar Tlalmanalco" : "Explore Tlalmanalco"}
        </a>
      </div>
    </article>
  );
}
