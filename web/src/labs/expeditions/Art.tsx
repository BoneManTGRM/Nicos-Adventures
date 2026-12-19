// Name the cells explicitly so new projects cannot shift existing illustrations.
const scenes = [
  "bridge","lever","pulley","gear","circuit","grid","tower","orbit",
  "farm","water","forest","market","evidence","robot","classifier","motor",
  "wind","savings","chance","recipe","selection","heart",
];
export function cell(index: number) {
  return {backgroundPosition: ((index%4)*100/3)+"% "+(Math.floor(index/4)*100/3)+"%"};
}
export function Portrait({index}:{index:number}) {
  return <span aria-hidden="true" className="nico-medallion" style={cell(index)}/>;
}
import "./art.css";

// Art is decorative. Keep every label, hint and result as localized HTML.
export function Plate({
  project,
  mission = 0,
}: {
  project?: string;
  mission?: number;
}) {
  const index = project ? Math.max(0, scenes.indexOf(project)) : mission;

  return (
    <div
      aria-hidden="true"
      className={"atlas-plate " + (project ? (index >=16 ? "atlas-project atlas-extra" : "atlas-project") : "atlas-quest")}
    >
      <div style={cell(index%16)} />
    </div>
  );
}
export function Panorama({
  kind,
}: {
  kind: "explorer" | "volcano" | "library" | "cosmos";
}) {
  return <div aria-hidden="true" className={"atlas-panorama atlas-" + kind} />;
}
