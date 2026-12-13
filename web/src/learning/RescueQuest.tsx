import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../app/AppStoreContext';
import { normalizeProgress } from './engine';
import {
  advance,
  deal,
  locks,
  points,
  medals,
  restoreQuest,
  vocabulary,
  worldWords,
  type QuestAction,
  type Puzzle,
} from './rescueQuest';
import { Glyph, Picture, Stars, worlds } from './QuestArt';
import { SkyRun } from './SkyRun';
import { QuestRound } from './QuestRound';
import type { Language } from '../types';
import './rescue-quest.css';

type Panel = 'map' | 'book' | 'sprint' | 'pause' | 'language' | 'result';
type Race = { seed: number; index: number; chain: number; score: number; hint: boolean; left: number };
function useChimes() {
  const ctx = useRef<AudioContext | null>(null);
  const [sound, set] = useState(false);
  useEffect(
    () => () => {
      void ctx.current?.close();
    },
    [],
  );
  function chime(notes: number[], enabled = sound) {
    if (!enabled || typeof AudioContext === 'undefined') return;
    const c = (ctx.current ??= new AudioContext());
    if (c.state === 'suspended') void c.resume();
    notes.forEach((frequency, i) => {
      const osc = c.createOscillator(),
        g = c.createGain(),
        t = c.currentTime + i * 0.07;
      osc.frequency.value = frequency;
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.07, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }
  return {
    chime,
    sound,
    toggle: () => {
      chime([523, 784], !sound);
      set(!sound);
    },
  };
}
export default function RescueQuest({ close, fromArcade }: { close: () => void; fromArcade?: boolean }) {
  const { profile, commitProfile, saveState } = useAppStore(),
    ui = profile.language,
    es = ui === 'es-MX';
  const progress = normalizeProgress(profile.learningLab);
  const target = progress.wordTarget ?? (es ? 'en' : 'es-MX');
  const other = target === 'en' ? 'es-MX' : 'en';
  const book = (progress.rescueQuest ?? restoreQuest())[target];
  const index = book.world,
    world = worlds[index],
    trail = book.trails[index];
  const [flying, fly] = useState(false);
  const [panel, open] = useState<Panel | null>(null);
  const [race, setRace] = useState<Race | null>(null);
  const { chime, sound, toggle } = useChimes();
  // Persist the answer immediately. Only the outgoing puzzle waits for its animation.
  const [celebration, celebrate] = useState<{ puzzle: Puzzle; key: string; chain: number } | null>(null);
  const roundKey = [target, index, trail.round, trail.step, race?.seed, race?.index].join(':');
  useEffect(() => {
    if (!celebration) return;
    if (panel) {
      celebrate(null);
      return;
    }
    const timer = setTimeout(() => celebrate(null), race ? 320 : 980);
    return () => clearTimeout(timer);
  }, [celebration, panel, !!race]);
  const done = !race && trail.step === locks && !celebration;
  const puzzle = celebration?.puzzle ?? (done ? null : deal(index, trail, target, race ?? undefined));
  const chain = race?.chain ?? trail.chain;
  const score = race?.score ?? trail.score;
  const count = book.trails.filter((t) => t.best > 0).length;
  const nextWorld = worlds
    .map((_, i) => (index + 1 + i) % worlds.length)
    .find((i) => book.trails[i].step < locks);
  const stars = book.trails.reduce((total, t) => total + t.best, 0);
  const [tab, changeTab] = useState(index);
  const [flip, turn] = useState<number | null>(null);
  const node = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const txt = (en: string, mx: string) => (es ? mx : en);
  function write(action: QuestAction) {
    commitProfile((c) => {
      if (c.id !== profile.id) return c;
      const state = normalizeProgress(c.learningLab),
        all = state.rescueQuest ?? restoreQuest();
      const live = all[target],
        active = live.trails[live.world];
      if (live.world !== index || active.step !== trail.step || active.round !== trail.round) return c;
      return {
        ...c,
        learningLab: {
          ...state,
          wordTarget: target,
          rescueQuest: { ...all, [target]: advance(live, action) },
        },
      };
    });
  }
  function switchLanguage(language: Language) {
    commitProfile((c) =>
      c.id !== profile.id
        ? c
        : { ...c, learningLab: { ...normalizeProgress(c.learningLab), wordTarget: language } },
    );
    open(null);
  }
  function travel(n: number) {
    setRace(null);
    write({ type: 'travel', world: n });
    open(null);
    chime([523, 784]);
  }
  function startRace() {
    setRace({
      seed: Math.floor(Math.random() * 100000),
      index: 0,
      score: 0,
      chain: 0,
      hint: false,
      left: 45,
    });
    open(null);
    chime([440, 660, 880]);
  }
  function hint(words: number[]) {
    if (race) setRace({ ...race, hint: true, chain: 0 });
    else write({ type: 'hint', words });
  }
  function win() {
    if (!puzzle || panel || celebration) return;
    celebrate({ puzzle, key: roundKey, chain });
    if (race) {
      setRace(
        (r) =>
          r && {
            ...r,
            index: r.index + 1,
            score: r.score + points(r.hint, r.chain),
            chain: r.hint ? 0 : r.chain + 1,
            hint: false,
          },
      );
    } else {
      write({ type: 'clear', answers: puzzle.answers });
      if (trail.step === locks - 1) chime([392, 523, 659, 784, 1047]);
    }
  }
  const racing = !!race && !panel;
  useEffect(() => {
    if (!racing) return;
    const until = performance.now() + (race?.left ?? 0) * 1000;
    const timer = setInterval(
      () => setRace((r) => r && { ...r, left: Math.max(0, (until - performance.now()) / 1000) }),
      200,
    );
    const pause = () => {
      if (document.hidden) open('pause');
    };
    document.addEventListener('visibilitychange', pause);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', pause);
    };
  }, [racing]);
  useEffect(() => {
    if (race?.left === 0 && !panel) {
      write({ type: 'sprint', score: race.score });
      open('result');
    }
  }, [race?.left, panel]);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const app = document.querySelector<HTMLElement>('.fw-app');
    if (app) app.inert = true;
    node.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      if (app) app.inert = false;
    };
  }, []);
  useEffect(() => {
    if (panel) {
      dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
    } else dialog.current?.close();
  }, [panel]);
  function dismiss() {
    if (panel === 'result') setRace(null);
    open(null);
  }
  const practice = fromArcade ? txt('Arcade', 'Sala de juegos') : txt('Word lessons', 'Lecciones');
  const map = txt('Worlds', 'Mundos'),
    album = txt('Word book', 'Álbum'),
    run = txt('Sprint', 'Carrera');
  const titles = {
    map,
    book: album,
    sprint: txt('45-second sprint', 'Carrera de 45 segundos'),
    pause: txt('Time out', 'Pausa'),
    language: txt('Language to learn', 'Idioma para aprender'),
    result: txt('Sprint complete!', '¡Carrera completa!'),
  };
  if (flying)
    return createPortal(
      <div className="rq" lang={ui} ref={node} tabIndex={-1} role="region" aria-label={txt('Sky Run', 'Vuelo mágico')}>
        <SkyRun
          book={book}
          ui={ui}
          target={target}
          write={write}
          close={() => fly(false)}
          chime={chime}
          sound={sound}
          toggle={toggle}
        />
      </div>,
      document.body,
    );
  return createPortal(
    <div
      className="rq"
      lang={ui}
      ref={node}
      tabIndex={-1}
      role="region"
      aria-label={txt('Word Rescue', 'Rescate de palabras')}
      data-world={index}
      data-mode={race ? 'sprint' : 'quest'}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !panel) open('pause');
      }}
    >
      <img className="rq-land" key={index} alt="" src={world.scene} />
      <div className="rq-glaze" />
      <div className="rq-stage">
        <header>
          <div className="rq-row">
            <button
              type="button"
              className="rq-circle"
              aria-label={race ? txt('Pause', 'Pausa') : practice}
              title={race ? txt('Pause', 'Pausa') : practice}
              onClick={() => (race ? open('pause') : close())}
            >
              <Glyph icon={race ? 'pause' : 'back'} />
            </button>
            <h1>
              {es ? 'Rescate' : 'Word'} <em>{es ? 'de palabras' : 'Rescue'}</em>
            </h1>
          </div>
          <div className="rq-row">
            <button
              className="rq-chip rq-lang"
              type="button"
              disabled={!!race}
              onClick={() => open('language')}
            >
              {target === 'en' ? txt('English', 'Inglés') : txt('Spanish', 'Español')} ▾
            </button>
            <button
              type="button"
              className="rq-circle"
              aria-pressed={sound}
              aria-label={txt('Sound', 'Sonido')}
              onClick={toggle}
            >
              <Glyph icon={sound ? 'sound' : 'muted'} />
            </button>
          </div>
        </header>
        <div className="rq-scores" data-running={!!race}>
          <strong>
            <Glyph icon="star" />
            {score}
          </strong>
          <span>{race ? Math.ceil(race.left) + ' s' : world[ui]}</span>
          <strong>
            <Glyph icon="bolt" />×{Math.max(1, Math.min(3, chain))}
          </strong>
        </div>
        {saveState.status === 'error' && (
          <div role="alert">{txt('Session only · Save unavailable', 'Solo esta sesión · No se guardó')}</div>
        )}
        {done ? (
          <div className="rq-freed">
            <Shower />
            <Stars count={medals(trail.clean)} />
            {count === worlds.length ? (
              <div className="rq-team">
                {worlds.map((w) => (
                  <img src={w.pet} alt={w.name} key={w.name} />
                ))}
              </div>
            ) : (
              <img src={world.pet} alt={world.name} />
            )}
            <h2>
              {count === worlds.length
                ? txt('All eight friends are safe!', '¡Los ocho están a salvo!')
                : es
                  ? '¡Rescataste a ' + world.name + '!'
                  : world.name + ' is free!'}
            </h2>
            <p>
              {trail.clean}/10 {txt('without hints', 'sin ayuda')} · {txt('Best', 'Récord')} {trail.record}
            </p>
            <p>
              {trail.clean === 10
                ? txt('Perfect rescue!', '¡Rescate perfecto!')
                : txt(
                    'Solve all ten without help for three stars.',
                    'Resuelve los diez sin ayuda para ganar tres estrellas.',
                  )}
            </p>
            <div className="rq-actions">
              {nextWorld !== undefined ? (
                <button className="rq-main" type="button" onClick={() => travel(nextWorld)}>
                  {worlds[nextWorld][ui]} →
                </button>
              ) : (
                <button className="rq-main" type="button" onClick={() => open('sprint')}>
                  {run} →
                </button>
              )}
              <button
                type="button"
                className="rq-chip"
                onClick={() => {
                  write({ type: 'pilot', pilot: index + 1 });
                  fly(true);
                }}
              >
                {txt('Fly with ', 'Vuela con ')}
                {world.name}
              </button>
              <button className="rq-chip" type="button" onClick={() => write({ type: 'restart' })}>
                {txt('Remix', 'Otra ronda')}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="rq-scene">
              <div className="rq-orb" data-charged={chain >= 3}>
                <i />
                <img src={world.pet} alt={world.name} />
                <b />
              </div>
              <div className="rq-track">
                <strong>
                  {race
                    ? txt('Words', 'Palabras') + ' · ' + race.index
                    : txt('Free ', 'Libera a ') + world.name + ' · ' + trail.step + '/' + locks}
                </strong>
                {!race && (
                  <div>
                    {Array.from({ length: locks }, (_, i) => (
                      <i key={i} data-lit={i < trail.step} />
                    ))}
                  </div>
                )}
              </div>
            </div>
            {puzzle && (
              <QuestRound
                key={celebration?.key ?? roundKey}
                puzzle={puzzle}
                target={target}
                ui={ui}
                paused={!!panel}
                sprint={!!race}
                assisted={race?.hint ?? trail.hint}
                hint={hint}
                win={win}
                chain={celebration?.chain ?? chain}
                chime={chime}
              />
            )}
          </>
        )}
        {!race && (
          <nav aria-label={txt('Adventure', 'Aventura')}>
            <button type="button" onClick={() => open('map')}>
              <Glyph icon="map" />
              {map}
              <small>{count}/8</small>
            </button>
            <button
              type="button"
              onClick={() => {
                changeTab(index);
                turn(null);
                open('book');
              }}
            >
              <Glyph icon="book" />
              {album}
              <small>{book.found.length}/48</small>
            </button>
            <button type="button" className="sky-enter" onClick={() => fly(true)}>
              <Glyph icon="sky-icon" />
              {txt('Sky Run', 'Vuelo')}
            </button>
            <button type="button" onClick={() => open('sprint')}>
              <Glyph icon="bolt" />
              {run}
            </button>
          </nav>
        )}
      </div>
      <dialog
        className="rq-dialog"
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          dismiss();
        }}
        aria-labelledby="rq-heading"
      >
        {panel && (
          <>
            <div className="rq-dialog-head">
              <h2 id="rq-heading">{titles[panel]}</h2>
              <button
                type="button"
                className="rq-circle"
                aria-label={txt('Close', 'Cerrar')}
                onClick={dismiss}
              >
                <Glyph icon="close" />
              </button>
            </div>
            {panel === 'map' ? (
              <>
                <p>
                  ★ {stars}/24 ·{' '}
                  {txt(
                    'Break ten locks to free each friend.',
                    'Abre diez candados para liberar a cada amigo.',
                  )}
                </p>
                <div className="rq-map-grid">
                  {worlds.map((w, i) => (
                    <button
                      type="button"
                      key={w.en}
                      onClick={() => travel(i)}
                      aria-pressed={index === i}
                      style={{
                        backgroundImage:
                          'linear-gradient(0deg,#081a3d 5%,transparent 85%),url(' + w.scene + ')',
                      }}
                    >
                      <img src={w.pet} alt="" />
                      <strong>{w[ui]}</strong>
                      {book.trails[i].best > 0 && book.trails[i].step === locks ? (
                        <Stars count={book.trails[i].best} />
                      ) : (
                        <span>{book.trails[i].step}/10</span>
                      )}
                    </button>
                  ))}
                </div>
                <button type="button" className="rq-chip" onClick={close}>
                  {practice}
                </button>
              </>
            ) : panel === 'book' ? (
              <>
                <div className="rq-page">
                  <button
                    type="button"
                    className="rq-circle"
                    aria-label={txt('Previous', 'Anterior')}
                    onClick={() => {
                      turn(null);
                      changeTab((tab + 7) % 8);
                    }}
                  >
                    ‹
                  </button>
                  <strong>
                    {worlds[tab][ui]} · {tab + 1}/8
                  </strong>
                  <button
                    type="button"
                    className="rq-circle"
                    aria-label={txt('Next', 'Siguiente')}
                    onClick={() => {
                      turn(null);
                      changeTab((tab + 1) % 8);
                    }}
                  >
                    ›
                  </button>
                </div>
                <p>{txt('Tap a word to see its translation.', 'Toca una palabra para ver su traducción.')}</p>
                <div className="rq-book-grid">
                  {worldWords(tab).map((id) => (
                    <button
                      type="button"
                      key={id}
                      disabled={!book.found.includes(id)}
                      onClick={() => turn(flip === id ? null : id)}
                    >
                      <Picture id={id} />
                      {book.review.includes(id) && <small>{txt('Practice', 'Practicar')}</small>}
                      {book.found.includes(id) ? (
                        <span lang={flip === id ? other : target}>
                          {vocabulary[id][flip === id ? other : target]}
                        </span>
                      ) : '?'}
                    </button>
                  ))}
                </div>
                {book.review.length > 0 && (
                  <button
                    type="button"
                    className="rq-chip"
                    onClick={() => {
                      open(null);
                      fly(true);
                    }}
                  >
                    {txt('Practice in Sky Run', 'Practicar en vuelo')} · {book.review.length}
                  </button>
                )}
                <button type="button" className="rq-main" onClick={() => travel(tab)}>
                  {txt('Visit', 'Visitar')} {worlds[tab][ui]} →
                </button>
              </>
            ) : panel === 'language' ? (
              <>
                <p>{txt('Your two adventures save separately.', 'Cada idioma guarda su propia aventura.')}</p>
                <div className="rq-actions">
                  {(['en', 'es-MX'] as const).map((l) => (
                    <button
                      type="button"
                      className={target === l ? 'rq-main' : 'rq-chip'}
                      key={l}
                      onClick={() => switchLanguage(l)}
                    >
                      {l === 'en' ? txt('English', 'Inglés') : txt('Spanish', 'Español')}
                    </button>
                  ))}
                </div>
              </>
            ) : panel === 'pause' ? (
              <div className="rq-actions">
                <button type="button" className="rq-main" onClick={dismiss}>
                  {txt('Resume', 'Continuar')}
                </button>
                <button
                  type="button"
                  className="rq-chip"
                  onClick={() => {
                    if (race) {
                      setRace(null);
                      open(null);
                    } else close();
                  }}
                >
                  {race ? txt('Leave sprint', 'Salir de la carrera') : practice}
                </button>
              </div>
            ) : (
              <>
                {panel === 'result' ? (
                  <>
                    <h3>{score} ★</h3>
                    <p>
                      {race?.index} {txt('words matched', 'palabras encontradas')}
                    </p>
                  </>
                ) : (
                  <p>
                    {txt(
                      'Match words from all eight worlds. Three correct in a row triples your points. Your rescue will wait here.',
                      'Encuentra palabras de los ocho mundos. Tres aciertos seguidos triplican los puntos. Tu rescate te espera aquí.',
                    )}
                  </p>
                )}
                <p>
                  {txt('Best score', 'Mejor puntuación')} · {book.sprint}
                </p>
                <div className="rq-actions">
                  <button className="rq-main" type="button" onClick={startRace}>
                    {panel === 'result' ? txt('Play again', 'Otra vez') : txt('Start sprint', 'Empezar')}
                  </button>
                  <button type="button" className="rq-chip" onClick={dismiss}>
                    {txt('Back to rescue', 'Volver al rescate')}
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </dialog>
    </div>,
    document.body,
  );
}

function Shower() {
  return (
    <div aria-hidden="true" className="rq-shower">
      {Array.from({ length: 36 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37) % 100) + '%',
            animationDelay: i * 0.043 + 's',
            background: ['#ffda5b', '#55ffe2', '#ff8abc', '#b797ff'][i % 4],
          }}
        />
      ))}
    </div>
  );
}
