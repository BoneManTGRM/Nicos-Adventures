import { useMemo, useState, type ComponentType } from 'react';
import type { LocalProfile } from '../types';
import { tr, ui } from '../i18n/core';
import { optionLabel } from '../i18n/display';
import { learningLabEnabled } from '../learning/enabled';
import { ARCADE_GAMES, ARCADE_ICONS } from './catalogs';
import type { Announce, UpdateProfile } from './common';
import { ARCADE_QUESTIONS } from './arcadeChallenges';
import { FRIENDLY_DUEL_ID } from './friendlyDuel';
import { arcadeMissionId, completeOnce, hasCompleted } from './progression';
import { WorldIcon } from './WorldIcon';
import { useArcadeFavorites } from './ArcadeFavorites';
import { TlalmanalcoEntry } from './TlalmanalcoEntry';
import { AppleHollowEntry } from './AppleHollowEntry';
import { NicoVolcanCupEntry, nicoVolcanCupTitle } from './NicoVolcanCupEntry';
import { MoonpawEntry } from './MoonpawEntry';
import { MascarasEntry } from './MascarasEntry';
import { SkullwingEntry } from './SkullwingEntry';
import { LumaLagoonEntry } from './LumaLagoonEntry';
import { StarfallEntry } from './StarfallEntry';
import { TimberlineEntry, safariTitle } from './TimberlineEntry';
import friends from '../assets/canopy/cover.webp';
import garage from '../assets/art/garage/garage-cover.webp';
import rainbow from '../assets/art/kingdom/kingdom-cloud.webp';
import unicorn from '../assets/art/unicorn-prance-v2.webp';
import rescue from '../assets/atlas/monster-lab.webp';
import numbers from '../assets/atlas/robo-lab.webp';
import stars from '../assets/art/story-star-2.webp';
import rescueWoods from '../assets/canopy/grove.webp';
import match from '../assets/atlas/learning-lab.webp';
import sentences from '../assets/atlas/robot-home.webp';

const categories = {
  all: ['All games', 'Todos'],
  explore: ['Explore', 'Explorar'],
  action: ['Action', 'Acción'],
  create: ['Create', 'Crear'],
  learn: ['Learn', 'Aprender'],
  saved: ['Favorites', 'Favoritos'],
};
type ArcadeFilter = keyof typeof categories;
type Poster = {
  id: string;
  genre: Exclude<ArcadeFilter, 'all' | 'saved'>;
  title: string;
  spanish?: string;
  keywords?: string;
  entry?: ComponentType<{ es: boolean }>;
  art?: string;
  description?: string[];
};

const games: Poster[] = [
  { id: 'friends-map', genre: 'explore', title: 'Nico & Friends', spanish: 'Nico y sus amigos', art: friends,
    keywords: 'clockwork canopy owls búhos', description: ['Swing through the treetops with five friends. Can you rescue all nine owlets?', 'Recorre las copas de los árboles con cinco amigos. ¿Podrás rescatar a los nueve búhos?'] },
  { id: 'nico-volcan-cup', genre: 'action', title: nicoVolcanCupTitle.en, spanish: nicoVolcanCupTitle['es-MX'], entry: NicoVolcanCupEntry,
    keywords: 'Number Dash Carrera de números math matemáticas arithmetic aritmética sums sumas restas operaciones fighting fighter battle combo pelea luchador combate' },
  { id: 'apple-hollow', genre: 'explore', title: 'Apple Hollow', spanish: 'Valle Manzana', entry: AppleHollowEntry, keywords: 'wildwood dragon dragón aldea' },
  { id: 'monster-garage', genre: 'create', title: 'Nico’s Truck Workshop', spanish: 'Taller de Nico', art: garage, keywords: 'Nico’s Monster Garage truck car auto camión taller',
    description: ['Build a truck and test it on the ramps.', 'Arma un camión y pruébalo en las rampas.'] },
  { id: 'moonpaw', genre: 'action', title: 'Moonpaw: Star Breaker', spanish: 'Moonpaw · Rompeastros', entry: MoonpawEntry, keywords: 'cat space gato espacio' },
  { id: 'tlalmanalco', genre: 'explore', title: 'Tlalmanalco', entry: TlalmanalcoEntry, keywords: "El Rayo luchador San Luis Obispo church iglesia volcano volcán flores" },
  { id: 'luma-lagoon', genre: 'explore', title: 'Luma Lagoon', spanish: 'Laguna Luma', entry: LumaLagoonEntry, keywords: 'axolotl ajolote' },
  { id: 'mascaras', genre: 'action', title: 'Máscaras del Volcán', entry: MascarasEntry, keywords: 'lucha libre wrestling' },
  { id: 'starfall-anglers', genre: 'explore', title: 'Starfall Anglers', entry: StarfallEntry, keywords: 'fishing pescar pesca acuario' },
  { id: 'rainbow-kingdom', genre: 'create', title: 'Becca’s Rainbow Kingdom', spanish: 'El reino arcoíris de Becca', art: rainbow, keywords: 'unicorn unicornio reino jardín',
    description: ['Design a trail and ride your unicorn.', 'Diseña un sendero y cabalga en tu unicornio.'] },
  { id: 'signal-run', genre: 'learn', title: 'Number Dash · Classic Math', spanish: 'Carrera de números · Matemáticas clásicas', art: numbers, keywords: 'math matemáticas robot boltbot' },
  { id: 'skullwing', genre: 'action', title: 'Skullwing', entry: SkullwingEntry,
    keywords: 'nacho gingerbread man hombre de jengibre cinderjaw frostfang voidveil monsters monstruos titans titanes' },
  { id: 'monster-rift', genre: 'action', title: 'Monster Rift Rescue', spanish: 'Rescate del portal monstruoso', art: rescue, keywords: 'monstruos',
    description: ['Rescue hatchlings with your own monster.', 'Rescata a las crías con tu propio monstruo.'] },
  { id: 'timberline-hunt', genre: 'explore', title: safariTitle.en, spanish: safariTitle['es-MX'], entry: TimberlineEntry,
    keywords: 'animales animals cámara camera photos fotos álbum elephant elefante bear oso zebra cebra' },
  { id: 'star-tag', genre: 'action', title: 'Star Tag Adventure', spanish: 'Aventura de Estrellas', art: stars, keywords: 'boltbot sparky aliens',
    description: ['Dodge bubbles with BoltBot and Sparky.', 'Esquiva burbujas con BoltBot y Sparky.'] },
];

if (learningLabEnabled) {
  games.push(
    { id: 'word-rescue', genre: 'learn', title: 'Word Rescue', spanish: 'Rescate de palabras', art: rescueWoods, keywords: 'english español inglés words animals palabras',
      description: ['Break the magic bubbles and free eight friends.', 'Rompe las burbujas mágicas y libera a ocho amigos.'] },
    { id: 'word-match', genre: 'learn', title: 'Word Match', spanish: 'Parejas de palabras', art: match, keywords: 'english español inglés',
      description: ['Match words in English and Spanish.', 'Une palabras en español e inglés.'] },
    { id: 'sentence-builder', genre: 'learn', title: 'Sentence Builder', spanish: 'Constructor de frases', art: sentences, keywords: 'english español inglés',
      description: ['Build a message for the robot.', 'Arma un mensaje para el robot.'] },
  );
}

function normalize(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’']/g, '').toLowerCase().trim();
}

export type ArcadeView = {
  filter: ArcadeFilter;
  query: string;
  classicOpen: boolean;
  detailed: boolean;
};

type ShelfProps = {
  profile: LocalProfile;
  open: (game: string, title: string) => void;
  view: ArcadeView;
  updateView: (changes: Partial<ArcadeView>) => void;
};

export function ArcadeCollection({ profile, open, view, updateView }: ShelfProps) {
  const { filter, query, classicOpen, detailed } = view;
  const { language } = profile;
  const es = language === 'es-MX', lang = es ? 1 : 0;
  const { favorites, toggle } = useArcadeFavorites(profile.id);
  const search = normalize(query);
  const browsing = !search && filter === 'all';
  const feature = browsing && !detailed;
  const includesGame = (id: string, genre: Poster['genre']) =>
    filter === 'all' || filter === genre || (filter === 'saved' && favorites.includes(id));
  const results = games.filter(g =>
    includesGame(g.id, g.genre)
      && normalize([g.title, g.spanish, g.keywords].join(' ')).includes(search));
  const classicGames = ARCADE_GAMES.filter(g => includesGame(g, 'learn')
    && normalize(g + ' ' + optionLabel(g, 'es-MX')).includes(search));
  const duelTitle = es ? 'Duelo de amistad de Nico' : 'Nico’s Friendship Duel';
  const showDuel = includesGame(FRIENDLY_DUEL_ID, 'action') && normalize('Nico’s Friendship Duel Duelo de amistad de Nico').includes(search);
  const classicCount = classicGames.length + Number(showDuel);
  const total = results.length + classicCount;

  function favorite(id: string, title: string) {
    return <button type="button" className="ac-favorite" aria-pressed={favorites.includes(id)}
      onClick={() => toggle(id)} aria-label={es ? `Favorito · ${title}` : `Favorite · ${title}`}>
      <WorldIcon name="heart" />
    </button>;
  }

  function poster(game: Poster) {
    const Entry = game.entry;
    const featured = feature && game.id === 'friends-map';
    const title = es && game.spanish ? game.spanish : game.title;
    const description = game.id === 'signal-run'
      ? `${tr(ui.bestScore, language)} · ${profile.arcadeScores[game.id] ?? 0}` : game.description?.[lang];
    return <div key={game.id} className={featured ? 'ac-poster ac-feature' : 'ac-poster'} data-game={game.id}>
      {Entry ? <Entry es={es} /> : (
        <article className={game.id === 'monster-rift' ? 'ac-native monster-arcade-entry' : 'ac-native'}>
          <img className="ac-cover" src={game.art} alt="" loading={featured ? 'eager' : 'lazy'} />
          {game.id === 'rainbow-kingdom' && <img className="ac-unicorn" src={unicorn} loading="lazy" alt="" />}
          <div className="ac-copy">
            {featured && <strong>{es ? 'El bosque de engranajes' : 'Clockwork Canopy'}</strong>}
            <h2>{title}</h2>
            <p>{description}</p>
            <button type="button" id={'arcade-play-' + game.id} data-testid={'open-' + game.id}
              aria-label={`${tr(ui.play, language)} ${title}`} onClick={() => open(game.id, title)}>
              {tr(ui.play, language)}
            </button>
          </div>
        </article>
      )}
      {favorite(game.id, title)}
    </div>;
  }

  return <div className="monster-arcade-shell arcade-hub ac-library">
    <section className="ac-directory" aria-label={es ? 'Sala de juegos' : 'Game Arcade'}>
      <div className="ac-toolbar">
        <div className="ac-filters" role="group" aria-label={es ? 'Categorías' : 'Categories'}>
          {(Object.keys(categories) as ArcadeFilter[]).map(id => (
            <button type="button" key={id} aria-pressed={filter === id} onClick={() => updateView({filter: id})}>
              {id === 'saved' && <WorldIcon name="heart" />}{categories[id][lang]}
            </button>
          ))}
        </div>
        <div className="ac-options">
          <label className="ac-search">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
          </svg>
          <input type="search" value={query} placeholder={es ? 'Buscar juegos' : 'Find a game'}
            aria-label={es ? 'Buscar juegos' : 'Find a game'} onChange={e => updateView({query: e.target.value})} />
          </label>
          <button className="ac-mode" type="button" aria-pressed={detailed}
            aria-label={es ? 'Ver descripciones' : 'Show game descriptions'}
            title={es ? 'Ver descripciones' : 'Show game descriptions'}
            onClick={() => updateView({detailed: !detailed})}>
            {detailed ? <WorldIcon name="more" /> :
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M4 6h.2M4 12h.2M4 18h.2M9 6h11M9 12h11M9 18h11" />
              </svg>}
          </button>
        </div>
      </div>
      {feature && poster(games[0])}
      <div className="ac-count" role="status">{es ? `${total} ${total === 1 ? 'juego' : 'juegos'}` : `${total} ${total === 1 ? 'game' : 'games'}`}</div>
      {!total && <div className="ac-empty">
        <WorldIcon name="heart" />
        <p>{filter === 'saved' && !favorites.length
          ? (es ? 'Toca el corazón de un juego para guardarlo aquí.' : 'Tap the heart on a game to save it here.')
          : (es ? 'No encontramos juegos con esos filtros.' : 'No games match those filters.')}</p>
        <button type="button" onClick={() => { updateView({filter: 'all', query: ''}); }}>{es ? 'Ver todos los juegos' : 'Show all games'}</button>
      </div>}
      <div className="ac-grid cg-entries" data-detailed={detailed}>{results.slice(feature ? 1 : 0).map(poster)}</div>
      {classicCount > 0 && <details key={filter + search} className="arcade-legacy" open={!browsing || classicOpen}
        onToggle={e => { if (browsing) updateView({classicOpen: e.currentTarget.open}); }}>
        <summary>{es ? 'Juegos clásicos y puntuaciones' : 'Classic games & high scores'} · {classicCount}</summary>
        {showDuel && <div className="ac-duel"><article className="arcade-featured-duel">
          <span aria-hidden="true">🥊</span><div><h2>{duelTitle}</h2>
          <p>{es ? 'Un duelo amistoso para convertir a tu rival en amigo.' : 'Play a friendly match and turn a rival into a friend.'}</p></div>
          <button type="button" className="fw-primary" id={'arcade-play-' + FRIENDLY_DUEL_ID.replaceAll(' ', '-')} onClick={() => open(FRIENDLY_DUEL_ID, duelTitle)}>{tr(ui.play, language)}</button>
        </article>{favorite(FRIENDLY_DUEL_ID, duelTitle)}</div>}
        <div className="fw-card-grid arcade-game-grid">{classicGames.map(game => {
          const questions = ARCADE_QUESTIONS[game] ?? [];
          const solved = questions.filter(item => hasCompleted(profile, arcadeMissionId(game, item.id))).length;
          const title = optionLabel(game, language);
          return <article className="fw-game-card" key={game}>
            <div aria-hidden="true">{ARCADE_ICONS[ARCADE_GAMES.indexOf(game)]}</div><h3>{title}</h3>
            <p>{tr(ui.bestScore, language)}: {profile.arcadeScores[game] ?? 0}</p>
            <progress aria-label={title} max={questions.length || 1} value={solved} />
            <small>{es ? 'Desafíos resueltos' : 'Challenges solved'}: {solved}/{questions.length}</small>
            <button type="button" id={'arcade-play-' + game.replaceAll(' ', '-')} onClick={() => open(game, title)}>{tr(ui.play, language)}</button>
            {favorite(game, title)}
          </article>;
        })}</div>
      </details>}
    </section>
  </div>;
}

export function ArcadeQuiz({ activeGame, profile, update, announce, close }: {
  activeGame: string; profile: LocalProfile; update: UpdateProfile; announce: Announce; close: () => void;
}) {
  const language = profile.language;
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answerIndex, setAnswerIndex] = useState<number | null>(null);
  const [sessionScore, setSessionScore] = useState(0);
  const questions = activeGame ? ARCADE_QUESTIONS[activeGame] ?? [] : [];
  const question = questions.length ? questions[questionIndex % questions.length] : null;
  const answeredCorrectly = question && answerIndex === question.correctIndex;
  const solvedCount = useMemo(() => activeGame ? questions.filter(item => hasCompleted(profile, arcadeMissionId(activeGame, item.id))).length : 0, [activeGame, profile, questions]);
  const answer = (index: number) => {
    if (!activeGame || !question || answerIndex !== null) return;
    setAnswerIndex(index);
    if (index !== question.correctIndex) { announce(language === "es-MX" ? `Intenta de nuevo en la siguiente ronda. ${question.explanation[language]}` : `Try again in the next round. ${question.explanation[language]}`); return; }
    const nextScore = sessionScore + 10; setSessionScore(nextScore);
    const best = Math.max(profile.arcadeScores[activeGame] ?? 0, nextScore);
    const baseProfile = { ...profile, arcadeScores: { ...profile.arcadeScores, [activeGame]: best } };
    const completion = completeOnce(baseProfile, arcadeMissionId(activeGame, question.id), 1); update(completion.profile);
    announce(language === "es-MX" ? `Respuesta correcta. ${question.explanation[language]}${completion.awarded ? " Ganaste una estrella." : ""}` : `Correct. ${question.explanation[language]}${completion.awarded ? " You earned one star." : ""}`);
  };
  const nextQuestion = () => { setQuestionIndex(current => current + 1); setAnswerIndex(null); };
  if (activeGame && question) return <div className="arcade-challenge-layout">
    <section className="arcade-challenge" aria-labelledby="arcade-question-heading">
      <header><button type="button" onClick={close}>← {language === "es-MX" ? "Todos los juegos" : "All games"}</button><div><small>{optionLabel(activeGame, language)}</small><h2 id="arcade-question-heading">{language === "es-MX" ? "Desafío" : "Challenge"} {questionIndex % questions.length + 1}/{questions.length}</h2></div><strong>{language === "es-MX" ? "Puntuación" : "Score"}: {sessionScore}</strong></header>
      <progress max={questions.length} value={solvedCount}>{solvedCount}/{questions.length}</progress><p className="arcade-question-text">{question.prompt[language]}</p>
      <div className="arcade-answer-grid" role="group" aria-label={question.prompt[language]}>{question.options.map((option, index) => {
        const selected = answerIndex === index, correct = answerIndex !== null && index === question.correctIndex, wrong = selected && !correct;
        return <button type="button" key={option.en} className={`${selected ? "selected" : ""} ${correct ? "correct" : ""} ${wrong ? "wrong" : ""}`.trim()} aria-pressed={selected} disabled={answerIndex !== null} onClick={() => answer(index)}><span>{String.fromCharCode(65 + index)}</span><strong>{option[language]}</strong></button>;
      })}</div>
      {answerIndex !== null && <div className={`arcade-feedback ${answeredCorrectly ? "correct" : "wrong"}`} role="status"><strong>{answeredCorrectly ? (language === "es-MX" ? "¡Correcto!" : "Correct!") : (language === "es-MX" ? "Buena práctica" : "Good practice")}</strong><p>{question.explanation[language]}</p><button type="button" className="fw-primary" onClick={nextQuestion}>{language === "es-MX" ? "Siguiente desafío" : "Next challenge"} →</button></div>}
    </section>
    <aside className="arcade-progress-card"><span aria-hidden="true">🏆</span><h3>{language === "es-MX" ? "Progreso del juego" : "Game progress"}</h3><p>{language === "es-MX" ? "Preguntas resueltas" : "Questions solved"}: {solvedCount}/{questions.length}</p><p>{tr(ui.bestScore, language)}: {profile.arcadeScores[activeGame] ?? 0}</p><small>{language === "es-MX" ? "Cada pregunta correcta otorga una estrella solo la primera vez." : "Each correct question awards one star only the first time."}</small></aside>
  </div>;
  return null;
}
