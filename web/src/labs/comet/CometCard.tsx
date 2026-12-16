import { WorldIcon } from "../../world/WorldIcon";
import sky from "../../assets/atlas/nl-comet.webp";
import "../volcanCupCard.css";
import "./card.css";

export function CometCard({ es }: { es: boolean }) {
  return (
    <a className="nl-cup nl-comet" data-testid="labs-comet-quest"
      href={"/games/comet-quest/?lang=" + (es ? "es-MX" : "en")}>
      <span className="nl-cup-art">
        <img src={sky} alt="" />
        <span className="nl-comet-star" />
      </span>
      <span className="nl-cup-copy">
        <span className="nl-cup-kind">
          <WorldIcon name="game" /> {es ? "Juego de matemáticas" : "Math game"}
        </span>
        <strong>{es ? "Misión Cometa" : "Comet Quest"}</strong>
        <span>{es ? "Explora 4 mundos, conoce a tus amigos y resuelve 24 niveles de matemáticas."
          : "Meet four friends and power up your comet across 24 math levels."}</span>
      </span>
      <span className="nl-cup-play"><WorldIcon name="play" /> {es ? "Jugar" : "Play"}</span>
    </a>
  );
}
