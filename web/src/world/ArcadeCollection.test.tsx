import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';
import { createProfile } from '../storage';
import { posterSubjects } from './posterSubjects';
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
    it(`passes ${language} to all nine standalone games in either view`, () => {
      for (const detailed of [false, true]) {
        const html = render({ detailed }, language);
        const links = [...html.matchAll(/<a\b[^>]*\bhref="(\/games\/[^"]+)"/g)]
          .map(([, href]) => new URL(href.replaceAll('&amp;', '&'), 'https://example.org'));
        expect(links.map(url => url.pathname).sort()).toEqual([
          '/games/apple-hollow/', '/games/luma-lagoon/', '/games/mascaras-del-volcan/',
          '/games/moonpaw/', '/games/nico-volcan-cup/', '/games/skullwing/', '/games/starfall-anglers/',
          '/games/timberline-hunt/', '/games/tlalmanalco/',
        ]);
        for (const link of links) expect(link.searchParams.get('lang')).toBe(language);
        const orchard = links.find(url => url.pathname === '/games/apple-hollow/');
        expect(orchard?.searchParams.get('play')).toBe('wildwood');
      }
    });
  }

  it('finds the safari by either language and keeps saved photo subjects across languages', () => {
    const profile = createProfile('Nico');
    for (const lang of ['en', 'es-MX'] as const) {
      const es = lang === 'es-MX';
      const title = es ? 'Safari fotográfico' : 'Wildlife Photo Safari';
      const results = render({ filter: 'explore', query: es ? 'wildlife photo' : 'safari fotografico' }, lang);
      expect(results).toContain(title);
      expect(results).toContain('open-timberline-hunt');
      expect(results).toContain('assets/trails/tusk.webp');
      expect(results).toContain((es ? 'Favorito' : 'Favorite') + ' · ' + title);
      const subjects = posterSubjects({ ...profile, language: lang }).filter(s => s.group === title);
      expect(subjects).toHaveLength(12);
      expect(subjects.find(s => s.key === 'arcade:Elephant')).toMatchObject({
        name: es ? 'Elefante africano' : 'Elephant', aliases: ['Elephant', 'Elefante africano'],
      });
    }
  });

  it('keeps the new fighter in Action and the original math game in Learn', () => {
    const action = render({ filter: 'action', query: 'number dash' });
    expect(action).toContain('Copa Volcán de Nico');
    expect(action).toContain('data-testid="open-nico-volcan-cup"');
    expect(action).toContain('/games/nico-volcan-cup/art/cover.webp');
    expect(action).not.toContain('open-signal-run');
    expect(render({ filter: 'action', query: 'carrera de numeros' }, 'en')).toContain('Nico’s Volcán Cup');
    expect(render({ query: 'copa volcan' })).toContain('open-nico-volcan-cup');
    expect(render({ filter: 'action', query: 'matematicas' })).toContain('carga tu ataque especial');
    expect(render({ filter: 'action', query: 'math' }, 'en')).toContain('charges your special move');
    const practice = render({ filter: 'learn', query: 'carrera de numeros' }, 'en');
    expect(practice).toContain('Number Dash · Classic Math');
    expect(practice).toContain('data-testid="open-signal-run"');
    expect(practice).not.toContain('open-nico-volcan-cup');
  });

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
