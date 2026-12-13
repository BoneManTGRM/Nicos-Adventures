import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';
import { createProfile } from '../storage';
import { ArcadeCollection, type ArcadeView } from './ArcadeCollection';

vi.mock('./ArcadeFavorites', () => ({
  useArcadeFavorites: () => ({ favorites: ['starfall-anglers', 'Animal Clue'], toggle: vi.fn() }),
}));

function render(patch: Partial<ArcadeView> = {}, language: 'en' | 'es-MX' = 'es-MX') {
  const profile = createProfile('Nico');
  profile.language = language;
  const view: ArcadeView = { query: '', filter: 'all', detailed: false, classicOpen: false, ...patch };
  return renderToStaticMarkup(<ArcadeCollection profile={profile} open={vi.fn()} view={view} updateView={vi.fn()} />);
}

describe('arcade library', () => {
  it('promotes the featured game only once and keeps all games in the detailed list', () => {
    const cards = render(), list = render({ detailed: true });
    const launchers = (html: string) => html.match(/data-testid="open-[^"]+"/g)?.sort();
    expect(cards.match(/data-testid="open-friends-map"/g)).toHaveLength(1);
    expect(launchers(cards)).toEqual(launchers(list));
    expect(cards).toContain('href="/games/starfall-anglers/?lang=es-MX"');
    expect(cards).toContain('href="/games/mascaras-del-volcan/?lang=es-MX"');
  });

  for (const language of ['en', 'es-MX'] as const) {
    it(`passes ${language} to all eight standalone games in either view`, () => {
      for (const detailed of [false, true]) {
        const html = render({ detailed }, language);
        const links = [...html.matchAll(/<a\b[^>]*\bhref="(\/games\/[^"]+)"/g)]
          .map(([, href]) => new URL(href.replaceAll('&amp;', '&'), 'https://example.org'));
        expect(links.map(url => url.pathname).sort()).toEqual([
          '/games/apple-hollow/', '/games/luma-lagoon/', '/games/mascaras-del-volcan/',
          '/games/moonpaw/', '/games/skullwing/', '/games/starfall-anglers/',
          '/games/timberline-hunt/', '/games/tlalmanalco/',
        ]);
        for (const link of links) expect(link.searchParams.get('lang')).toBe(language);
        const orchard = links.find(url => url.pathname === '/games/apple-hollow/');
        expect(orchard?.searchParams.get('play')).toBe('wildwood');
      }
    });
  }

  it('searches both languages, including unaccented names', () => {
    expect(render({ query: 'mascaras' })).toContain('open-mascaras');
    expect(render({ query: 'NUMBER DASH' })).toContain('Carrera de números');
    expect(render({ query: 'laguna' })).toContain('open-luma-lagoon');
    expect(render({ query: 'fishing', filter: 'create' })).toContain('Ver todos los juegos');
  });

  it('shows favorite games and saved classic challenges together', () => {
    const filtered = render({ filter: 'saved' });
    expect(filtered).toContain('open-starfall-anglers');
    expect(filtered).toContain('arcade-play-Animal-Clue');
    expect(filtered).not.toContain('open-friends-map');
    expect(filtered).not.toContain('arcade-play-Robot-Memory');
  });
});
