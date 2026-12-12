import "./starfall-entry.css";

export function TlalmanalcoEntry({ es }: { es: boolean }) {
  return (
    <article className="starfall-entry tlalmanalco-entry" aria-labelledby="tlalmanalco-title">
      <img className="starfall-entry__coast" src="/games/tlalmanalco/cover.webp" width="960" height="540" alt="" />
      <div className="starfall-entry__copy">
        <h2 id="tlalmanalco-title">Tlalmanalco</h2>
        <p>{es
          ? "Ponte la máscara de Mariposa y encuentra cinco flores mágicas entre el puente, el mercado y la capilla."
          : "Wear Mariposa’s lucha mask and find five magical flowers hidden between the bridge, market and chapel."}</p>
        <a data-testid="open-tlalmanalco" href={es ? "/games/tlalmanalco/?lang=es-MX" : "/games/tlalmanalco/?lang=en"}>
          {es ? "Explorar Tlalmanalco" : "Explore Tlalmanalco"}
        </a>
      </div>
    </article>
  );
}
