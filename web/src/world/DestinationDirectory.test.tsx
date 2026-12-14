import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { createProfile } from "../storage";
import { DestinationDirectory, filterDestinations } from "./DestinationDirectory";

describe("destination guide", () => {
  it("searches names and activities in either language, ignoring accents, case and apostrophe style", () => {
    const search = (query: string) => filterDestinations(createProfile("Nico"), "all", "any", query);
    expect(search("  HABITATS   monstruos ").visible.map(place => place.id)).toEqual(["monster-habitats"]);
    expect(search("Becca's").visible.map(place => place.id)).toEqual(["becca-corner"]);
    expect(search("fósiles").visible.map(place => place.id)).toEqual(["dinosaur-valley"]);
    expect(search("peliculas")).toMatchObject({ count: 1, showClubhouse: true });
    expect(search("no-such-place")).toMatchObject({ count: 0, showClubhouse: false });
  });

  it("filters visits without changing the passport and counts the Clubhouse exactly once", () => {
    const profile = createProfile("Nico");
    profile.sectionVisits["robo-lab"] = 4;
    profile.nico.clubhouseVisited = true;
    const all = filterDestinations(profile, "all", "any", "");
    expect(all.visited).toBe(2);
    expect(filterDestinations(profile, "all", "unvisited", "")).toMatchObject({
      count: all.count - 2, visited: 2, showClubhouse: false,
    });
    expect(filterDestinations(profile, "home", "visited", "")).toMatchObject({
      count: 1, visited: 2, showClubhouse: true,
    });
    expect(filterDestinations(profile, "create", "visited", "robot")).toMatchObject({
      count: 1, visited: 2, showClubhouse: false,
    });
  });

  it("localizes discovery controls and only opens Dinosaur Valley once unlocked", () => {
    const profile = createProfile("Nico");
    profile.language = "es-MX";
    const render = (valleyUnlocked: boolean) => renderToStaticMarkup(
      <DestinationDirectory profile={profile} open={vi.fn()} valleyUnlocked={valleyUnlocked} />,
    );
    const locked = render(false);
    expect(locked).toContain('aria-label="Buscar destinos"');
    expect(locked).toContain('aria-label="Filtrar por visitas"');
    expect(locked).toContain("Juega con sombras y repara el Puente Estelar para entrar.");
    expect(locked).toContain("atlas-place is-locked");
    expect(render(true)).not.toContain("atlas-place is-locked");
  });
});
