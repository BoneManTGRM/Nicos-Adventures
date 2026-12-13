import { useEffect, useRef, useState } from 'react';
import type { Language } from '../types';
import sky from '../assets/canopy/roost.webp';
import { Glyph, Picture, Stars, worlds } from './QuestArt';
import { vocabulary as words, type Journal, type QuestAction } from './rescueQuest';
import { takeOff, crossGate, flightLength, type Flight } from './skyRun';
import './sky-run.css';

type Props = {
  book: Journal;
  ui: Language;
  target: Language;
  write: (a: QuestAction) => void;
  close: () => void;
  chime: (notes: number[]) => void;
  sound: boolean;
  toggle: () => void;
};
function Pilot({ id }: { id: number }) {
  return id ? (
    <img alt="" src={worlds[id - 1].pet} />
  ) : (
    <svg aria-hidden="true" viewBox="0 0 112 96" stroke="#172c58" strokeLinejoin="round" strokeWidth="3">
      <path d="M6 14 106 42 29 85 35 57Z" fill="#ecfbff" />
      <path d="M6 14 106 42 35 57Z" fill="#fff9c9" />
      <path d="M29 85 47 45 106 42Z" fill="#ffb432" />
      <path d="M6 14 47 45 35 57Z" fill="#ff654e" />
      <path d="M47 45 106 42 51 65Z" fill="#ffe67e" />
    </svg>
  );
}
const centers = [16.67, 50, 83.33];
export function SkyRun({ book, ui, target, write, close, chime, sound, toggle }: Props) {
  const text = (en: string, es: string) => (ui === 'en' ? en : es);
  const other = target === 'en' ? 'es-MX' : 'en';
  const [fast, speed] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [paused, pause] = useState(false);
  const [lane, steer] = useState(1);
  const [result, land] = useState<Flight | null>(null);
  const [choice, choose] = useState<number | null>(null);
  const [flash, show] = useState(false);
  const arena = useRef<HTMLDivElement>(null);
  const clock = useRef(0);
  const idle = useRef(0);
  const phase = useRef<'approach' | 'dash' | 'reveal'>('approach');
  const active = useRef(true);
  const startScore = useRef(0);
  const pilot = book.pilot;
  const name = pilot ? worlds[pilot - 1].name : text('Paper plane', 'Avión de papel');
  const best = book.flights[Number(fast)];
  const current = flight?.gates[flight.at];
  const hit = current && choice !== null && current.lanes[choice] === current.word;
  const title = text('Sky Run', 'Vuelo mágico');
  function reset() {
    clock.current = 0;
    phase.current = 'approach';
    choose(null);
    show(false);
    steer(1);
    pause(false);
    arena.current?.style.setProperty('--gate', '86%');
  }
  function start() {
    idle.current = 0;
    reset();
    startScore.current = best;
    land(null);
    setFlight(takeOff(book, fast));
    chime([392, 523, 784]);
  }
  function pick(n: number) {
    if (!flight || paused || phase.current !== 'approach') return;
    phase.current = 'dash';
    clock.current = 0;
    choose(n);
    if (n >= 0) {
      steer(n);
      chime([440]);
      idle.current = 0;
    } else idle.current++;
  }
  function goBack() {
    if (flight) {
      pause(!paused);
      return;
    }
    if (result) {
      land(null);
      return;
    }
    close();
  }
  const tick = useRef((dt: number) => {});
  tick.current = (dt) => {
    if (!flight || !current || paused || !arena.current) return;
    const el = arena.current;
    clock.current += dt;
    if (phase.current === 'approach') {
      // In relaxed play the orbs hover halfway across the sky until a lane is chosen.
      const duration = fast ? 4.8 - flight.at * 0.17 : 2.1;
      const t = Math.min(1, clock.current / duration);
      const x = 86 - (fast ? 52 : 22) * t;
      el.style.setProperty('--gate', x + '%');
      el.style.setProperty('--remaining', String(fast ? 1 - t : 1));
      if (t === 1 && fast) pick(-1);
    } else if (phase.current === 'dash') {
      if (clock.current < 0.31 || choice === null) return;
      phase.current = 'reveal';
      clock.current = 0;
      show(true);
      chime(hit ? [523, 659, 784] : [349, 294]);
    } else if (clock.current >= (hit ? 0.72 : 1.6)) {
      const next = crossGate(flight, choice!);
      write({ type: 'gate', word: current.word, correct: !!hit });
      reset();
      if (next.at === flightLength) {
        write({ type: 'land', fast, score: next.score });
        setFlight(null);
        land(next);
        chime([392, 523, 659, 784, 1047]);
      } else {
        setFlight(next);
        if (idle.current >= 2) {
          idle.current = 0;
          pause(true);
        }
      }
    }
  };
  useEffect(() => {
    if (!flight || paused) return;
    active.current = true;
    let previous = performance.now(),
      frame = 0;
    const animate = (now: number) => {
      if (!active.current) return;
      tick.current(Math.min(0.1, (now - previous) / 1000));
      previous = now;
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    const stop = () => {
      active.current = false;
      pause(true);
    };
    const hide = () => {
      if (document.hidden) stop();
    };
    window.addEventListener('blur', stop);
    document.addEventListener('visibilitychange', hide);
    return () => {
      active.current = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('blur', stop);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [flight, paused]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.altKey || e.ctrlKey) return;
      if (e.key === 'Escape') {
        goBack();
        return;
      }
      if (!flight || paused || phase.current !== 'approach') return;
      if (['1', '2', '3'].includes(e.key)) pick(Number(e.key) - 1);
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        steer(Math.max(0, Math.min(2, lane + (e.key === 'ArrowUp' ? -1 : 1))));
      } else if (e.code === 'Space' && !(e.target as HTMLElement).closest('button:not(.sky-lane)')) {
        e.preventDefault();
        pick(lane);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  return (
    <div className="sky-run" data-paused={paused} data-flying={!!flight}>
      <img className="rq-land" src={sky} alt="" />
      <div className="rq-glaze" />
      <header inert={paused}>
        <div className="rq-row">
          <button
            type="button"
            className="rq-circle"
            onClick={goBack}
            aria-label={flight ? text('Pause', 'Pausa') : text('Back', 'Volver')}
          >
            <Glyph icon={flight ? 'pause' : 'back'} />
          </button>
          <h1>{title}</h1>
        </div>
        <div className="rq-row">
          <strong className="sky-points">
            <Glyph icon="star" />
            {flight?.score ?? result?.score ?? best}
          </strong>
          <button
            type="button"
            className="rq-circle"
            aria-label={text('Sound', 'Sonido')}
            aria-pressed={sound}
            onClick={toggle}
          >
            <Glyph icon={sound ? 'sound' : 'muted'} />
          </button>
        </div>
      </header>
      {flight && current ? (
        <div className="sky-game" aria-hidden={paused} inert={paused}>
          <div className="sky-call" aria-live="polite">
            <span>
              {flash && choice === -1
                ? text('Time’s up', 'Se acabó el tiempo')
                : flash
                  ? hit
                    ? text('Great catch!', '¡Muy bien!')
                    : text('Look for this one', 'Busca esta imagen')
                  : text('Fly to', 'Vuela hacia')}
            </span>
            <h2 lang={target}>
              {flash && <Picture id={current.word} />}
              {words[current.word][target]}
              {flash && <small lang={other}> · {words[current.word][other]}</small>}
            </h2>
          </div>
          <div
            ref={arena}
            className="sky-arena"
            data-dash={choice !== null}
            data-flash={flash}
            data-fast={fast}
          >
            <div className="sky-time" />
            <div className="sky-lines" aria-hidden="true">
              {Array.from({ length: 20 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    top: ((i * 43) % 100) + '%',
                    animationDelay: -(i * 0.39) + 's',
                    animationDuration: 1.3 + (i % 4) * 0.5 + 's',
                  }}
                />
              ))}
            </div>
            {current.lanes.map((id, i) => (
              <button
                key={flight.at + '-' + i}
                type="button"
                className="sky-lane"
                lang={other}
                aria-label={words[id][other]}
                data-lane={i}
                aria-pressed={lane === i}
                data-mark={flash ? (id === current.word ? 'yes' : choice === i ? 'miss' : '') : ''}
                aria-disabled={choice !== null}
                onClick={() => pick(i)}
              >
                <span className="sky-orb">
                  <Picture id={id} />
                </span>
                <kbd>{i + 1}</kbd>
              </button>
            ))}
            <div className="sky-pilot" style={{ top: centers[lane] + '%' }}>
              <Pilot id={pilot} />
            </div>
          </div>
          <div className="sky-status">
            <strong>
              {flight.at + 1}/{flightLength}
            </strong>
            <span>
              {flash
                ? hit
                  ? '+' + 100 * Math.min(3, flight.chain + 1)
                  : text('Keep flying!', '¡Sigue volando!')
                : fast
                  ? text('Tap a lane before the rings pass', 'Toca una fila antes de que pasen los aros')
                  : text('Tap a lane or press 1, 2, 3', 'Toca una fila o presiona 1, 2, 3')}
            </span>
            <strong>×{Math.min(3, Math.max(1, flash ? (hit ? flight.chain + 1 : 1) : flight.chain))}</strong>
          </div>
        </div>
      ) : result ? (
        <section className="sky-card">
          <Stars count={result.hits === 12 ? 3 : result.hits >= 8 ? 2 : result.hits >= 4 ? 1 : 0} />
          <h2>
            {result.score > startScore.current
              ? text('New record!', '¡Nuevo récord!')
              : text('Flight complete!', '¡Vuelo completo!')}
          </h2>
          <p>
            {result.hits}/12 {text('caught', 'aciertos')} · {text('Best', 'Récord')} {best}
          </p>
          {result.missed.length > 0 && (
            <>
              <p>{text('Try these again next flight', 'Practica en tu próximo vuelo')}</p>
              <div className="sky-review">
                {result.missed.map((id) => (
                  <span key={id}>
                    <Picture id={id} />
                    <bdi lang={target}>{words[id][target]}</bdi> · <bdi lang={other}>{words[id][other]}</bdi>
                  </span>
                ))}
              </div>
            </>
          )}
          <div className="rq-actions">
            <button className="rq-main" onClick={start}>
              {text('Fly again', 'Volar otra vez')}
            </button>
            <button className="rq-chip" onClick={close}>
              {text('Back to rescue', 'Volver al rescate')}
            </button>
          </div>
        </section>
      ) : (
        <section className="sky-card">
          <div className="sky-hero">
            <Pilot id={pilot} />
          </div>
          <h2>{name}</h2>
          <p>
            {text(
              'Free friends in Worlds to fly with them.',
              'Libera amigos en Mundos para volar con ellos.',
            )}
          </p>
          <div className="sky-crew">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((id) => (
              <button
                type="button"
                key={id}
                disabled={id > 0 && !book.trails[id - 1].best}
                aria-label={id ? worlds[id - 1].name : text('Paper plane', 'Avión de papel')}
                aria-pressed={pilot === id}
                onClick={() => {
                  write({ type: 'pilot', pilot: id });
                  chime([523, 784]);
                }}
              >
                <Pilot id={id} />
              </button>
            ))}
          </div>
          <div className="sky-speed">
            {[false, true].map((f) => (
              <button
                key={Number(f)}
                aria-pressed={fast === f}
                className="rq-chip"
                type="button"
                onClick={() => speed(f)}
              >
                {f ? text('Turbo', 'Turbo') : text('Relaxed', 'Tranquilo')}
              </button>
            ))}
          </div>
          <p>
            {fast
              ? text(
                  'Choose a lane before the pictures pass. Each round gets faster.',
                  'Elige una fila antes de que pasen las imágenes. La velocidad aumenta.',
                )
              : text(
                  'Tap the lane with the matching picture. Take your time.',
                  'Toca la fila con la imagen correcta. Tómate tu tiempo.',
                )}
          </p>
          {book.review.length > 0 && (
            <p className="sky-note">
              {text('Your tricky words fly first.', 'Primero verás las palabras difíciles.')}
            </p>
          )}
          <button className="rq-main" type="button" onClick={start}>
            <Glyph icon="play" />
            {text('Take off', 'Despegar')}
          </button>
        </section>
      )}
      {paused && (
        <div className="sky-shade">
          <div className="sky-card" role="dialog" aria-modal="true">
            <h2>{text('Flight paused', 'Vuelo en pausa')}</h2>
            <div className="rq-actions">
              <button autoFocus type="button" className="rq-main" onClick={() => pause(false)}>
                {text('Resume', 'Continuar')}
              </button>
              <button
                type="button"
                className="rq-chip"
                onClick={() => {
                  reset();
                  setFlight(null);
                }}
              >
                {text('End flight', 'Terminar vuelo')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
