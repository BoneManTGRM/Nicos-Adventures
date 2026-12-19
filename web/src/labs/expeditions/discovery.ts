import { measure, models, type Model, type Dial } from "./models";
import { routes } from "./missions";

const tabs = [
  "1",
  "missions",
  "skills",
  "museum",
  "family",
  "world",
  "space",
  "city",
  "tutor",
  "sync",
];
export function destination(tab: number, route: number, project: string) {
  const parent =
    route === 0 ? "volcano" : route > 0 ? "mission-" + (route + 1) : tabs[tab];
  return project ? parent + "." + project : parent;
}
export function decode(value: string | null) {
  const [parent, project] = (value || "1").split(".");
  const route =
    parent === "volcano"
      ? 0
      : routes.findIndex((_, i) => parent === "mission-" + (i + 1));
  return {
    tab: route >= 0 ? 1 : Math.max(0, tabs.indexOf(parent)),
    route,
    selected: models.find((m) => m.id === project)?.id || "",
  };
}

function positions(d: Dial) {
  const step = d[4] || 1;
  return Array.from(
    { length: 1 + (d[2] - d[1]) / step },
    (_, i) => d[1] + step * i,
  );
}
// Pick reachable inverse problems, excluding solutions at the starting dial.
export function targets(s: Model) {
  const points = positions(s.a).flatMap((a) =>
    positions(s.b).map((b) => ({ a, b, result: measure(s, a, b) })),
  );
  return (["a", "b"] as const).map((fixed) => {
    const free: "a" | "b" = fixed === "a" ? "b" : "a";
    const candidates = points.filter(
      (p) =>
        p.result !== measure(s, s.a[3], s.b[3]) &&
        p.result !==
          measure(
            s,
            fixed === "a" ? p.a : s.a[3],
            fixed === "b" ? p.b : s.b[3],
          ),
    );
    const options = candidates.filter(
      (p) => p[free] !== s[free][1] && p[free] !== s[free][2],
    );
    const pool = options.length ? options : candidates;
    const point = pool[Math.floor(pool.length * (fixed === "a" ? 0.63 : 0.31))];
    return { fixed, free, value: point[fixed], target: point.result };
  });
}
