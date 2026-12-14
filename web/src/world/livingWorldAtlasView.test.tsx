import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LivingWorldAtlas } from "./LivingWorldAtlas";
import { IllustratedWorldMap } from "./IllustratedWorldMap";

describe("Illustrated World Map", () => {
  it("uses the premium broken-bridge artwork before Dinosaur Valley unlocks", () => {
    const markup = renderToStaticMarkup(
      <IllustratedWorldMap
        alt="Living illustrated map of Nico's World"
        description="Choose a landmark below. No dragging or time limit."
        dinosaurValleyAvailable={false}
      />,
    );

    expect(markup).toContain('data-map-art="premium-storybook"');
    expect(markup).toContain('data-valley-status="locked"');
    expect(markup).toContain("nicos-world-map-1672.webp");
    expect(markup).not.toContain("nicos-world-map-restored-1672.webp");
  });

  it("switches to the restored bridge artwork after the route opens", () => {
    const markup = renderToStaticMarkup(
      <IllustratedWorldMap
        alt="Mapa ilustrado viviente del Mundo de Nico"
        description="Elige un lugar abajo. No necesitas arrastrar ni tienes límite de tiempo."
        dinosaurValleyAvailable
      />,
    );

    expect(markup).toContain('data-valley-status="open"');
    expect(markup).toContain("nicos-world-map-restored-1672.webp");
    expect(markup).toContain("Mapa ilustrado viviente del Mundo de Nico");
  });
});

describe("Living world navigation", () => {
  it.each([
    ["en", false, "Dinosaur Valley", "Repair the Star Bridge"],
    ["es-MX", true, "Valle de dinosaurios", "Puente Estelar restaurado"],
  ] as const)("uses one button per pin and reflects route access in %s", (language, available, valley, route) => {
    const markup = renderToStaticMarkup(
      <LivingWorldAtlas language={language} dinosaurValleyAvailable={available} open={() => {}} />,
    );

    expect(markup.match(/<button /g)).toHaveLength(6);
    expect(markup.match(/class="world-atlas__pin"/g)).toHaveLength(6);
    expect(markup).toContain('href="#star-bridge"');
    expect(markup).toContain(route);
    const locked = markup.match(/<button [^>]*aria-haspopup="dialog"[^>]*>/g) ?? [];
    expect(locked).toHaveLength(available ? 0 : 1);
    if (!available) expect(locked[0]).toContain(valley);
  });
});
