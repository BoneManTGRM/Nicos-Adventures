import { WorldIcon } from "../../world/WorldIcon";
import sky from "../../assets/atlas/nl-comet.webp";
import comet from "./comet.svg";
import "../volcanCupCard.css";
import "./card.css";

export function CometCard({ es }: { es: boolean }) {
  return (
    <a className="nl-cup nl-comet" data-testid="labs-comet-quest"
      href={"/games/comet-quest/?lang=" + (es ? "es-MX" : "en")}>
      <span className="nl-cup-art">
        <img src={sky} alt="" />
        <img src={comet} alt="" className="nl-comet-star" />
      </span>
      <span className="nl-cup-copy">
        <span className="nl-cup-kind">
          <WorldIcon name="game" /> {es ? "Juego de matemáticas" : "Math game"}
        </span>
        <strong>{es ? "Misión Cometa" : "Comet Quest"}</strong>
        <span>{es ? "Rompe bloques y resuelve retos de matemáticas en 12 niveles."
          : "Bounce through 12 levels of bricks, number patterns and math puzzles."}</span>
      </span>
      <span className="nl-cup-play"><WorldIcon name="play" /> {es ? "Jugar" : "Play"}</span>
    </a>
  );
}
