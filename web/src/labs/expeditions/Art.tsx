import { models } from "./models";
import "./art.css";

// Art is decorative. Keep every label, hint and result as localized HTML.
export function Plate({
  project,
  mission = 0,
}: {
  project?: string;
  mission?: number;
}) {
  const index = project ? models.findIndex((m) => m.id === project) : mission;
  const cols = project ? 6 : 4;
  return (
    <div
      aria-hidden="true"
      className={"atlas-plate " + (project ? "atlas-project" : "atlas-quest")}
    >
      <div
        style={{
          backgroundPosition: `${(100 * (index % cols)) / (cols - 1)}% ${(100 * Math.floor(index / cols)) / 3}%`,
        }}
      />
    </div>
  );
}
export function Panorama({
  kind,
}: {
  kind: "explorer" | "volcano" | "library";
}) {
  return <div aria-hidden="true" className={"atlas-panorama atlas-" + kind} />;
}
