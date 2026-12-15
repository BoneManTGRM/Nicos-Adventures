import { nicoVolcanCupTitle, nicoVolcanCupUrl } from "./volcanCup";
import { WorldIcon } from "../world/WorldIcon";
import "./volcanCupCard.css";

// Volcán Cup is practice, separate from the numbered lessons and printable workshops.
export function VolcanCupCard({ es }: { es: boolean }) {
  return (
    <a id="cup-link" className="nl-cup" data-testid="labs-volcan-cup" href={nicoVolcanCupUrl(es)}>
      <span className="nl-cup-art">
        <img src="/games/nico-volcan-cup/art/cover.webp" alt="" width="790" height="527" />
      </span>
      <span className="nl-cup-copy">
        <span className="nl-cup-kind">
          <WorldIcon name="game" /> {es ? "Juego de matemáticas" : "Math game"}
        </span>
        <strong>{nicoVolcanCupTitle[es ? "es-MX" : "en"]}</strong>
        <span>{es ? "Elige duelo, tenis o tiros libres. ¡Invita a un amigo con un código!"
          : "Choose battle, tennis or free throws. Invite a friend with a code!"}</span>
      </span>
      <span className="nl-cup-play"><WorldIcon name="play" /> {es ? "Jugar" : "Play"}</span>
    </a>
  );
}
