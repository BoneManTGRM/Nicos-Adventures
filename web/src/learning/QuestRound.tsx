import { useEffect, useState } from 'react';
import { Glyph, Picture } from './QuestArt';
import { vocabulary as words, points, type Puzzle } from './rescueQuest';
import type { Language } from '../types';

type Props = {
  puzzle: Puzzle;
  ui: Language;
  target: Language;
  assisted: boolean;
  sprint: boolean;
  paused: boolean;
  chain: number;
  hint: (words: number[]) => void;
  win: () => void;
  chime: (notes: number[]) => void;
};
export function QuestRound({ puzzle, ui, target, assisted, sprint, paused, chain, hint, win, chime }: Props) {
  const [linked, link] = useState<number | null>(null);
  const [picked, select] = useState<number[]>([]);
  const [miss, wrong] = useState<number | null>(null);
  const [won, success] = useState(false);
  const [help, reveal] = useState(assisted);
  const { kind, options, letters, answers, solution } = puzzle;
  const pairs = kind === 'pairs';
  const spell = kind === 'spell',
    order = kind === 'order',
    name = kind === 'name';
  const items = pairs
    ? answers.concat(options.filter((n) => answers.includes(n)).map((n) => n + words.length))
    : spell
      ? letters.map((_, i) => i)
      : options;
  const answer = pairs
    ? (linked ?? answers.find((id) => !picked.includes(id)) ?? answers[0])
    : answers[order ? Math.min(picked.length, 2) : 0];
  const es = ui === 'es-MX';
  const other = target === 'en' ? 'es-MX' : 'en';
  const pair = (id: number) => (
    <span><span lang={target}>{words[id][target]}</span> · <span lang={other}>{words[id][other]}</span></span>
  );
  const prompt = pairs
    ? es
      ? 'Une cada imagen con su palabra'
      : 'Pair each picture with its word'
    : order
      ? es
        ? 'Toca en orden'
        : 'Tap in order'
      : spell
        ? es
          ? 'Arma la palabra'
          : 'Spell the word'
        : name
          ? es
            ? 'Elige la palabra'
            : 'Choose the word'
          : es
            ? 'Busca la imagen'
            : 'Find the picture';
  const gain = points(help, chain);
  function showHint() {
    if (!help) {
      reveal(true);
      hint(pairs || order ? answers.filter((id) => !picked.includes(id)) : [answer]);
    }
  }
  function pick(n: number) {
    if (won || paused || picked.includes(n)) return;
    if (pairs) {
      if (n < words.length) {
        link(n);
        wrong(null);
        chime([440]);
        return;
      }
      n -= words.length;
      if (linked === null || picked.includes(n)) return;
      if (n !== linked) {
        wrong(n);
        showHint();
        chime([294, 247]);
        return;
      }
      link(null);
    }
    if (spell ? letters[n] !== solution[picked.length] : n !== answer) {
      wrong(n);
      showHint();
      chime([294, 247]);
      return;
    }
    wrong(null);
    select([...picked, n]);
    if (picked.length + 1 === (spell ? solution.length : answers.length)) {
      success(true);
      win();
      chime([523, 659, 784, ...(chain >= 2 && !help ? [1047] : [])]);
    } else chime([392 + picked.length * 45]);
  }
  useEffect(() => {
    function hotkey(e: KeyboardEvent) {
      if (paused || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      const pos = Number(e.key) - 1;
      if (items[pos] !== undefined) pick(items[pos]);
      else if (spell && e.key.length === 1) {
        const key = e.key.toLowerCase().normalize('NFD')[0];
        const index = letters.findIndex((l, i) => !picked.includes(i) && l.normalize('NFD')[0] === key);
        if (index !== -1) pick(index);
      }
    }
    window.addEventListener('keydown', hotkey);
    return () => window.removeEventListener('keydown', hotkey);
  });
  const preview = help || sprint ? null : chain === 0 && kind === 'picture' ? words[answer][other] : null;
  return (
    <section className="rq-round" data-kind={kind} data-won={won} aria-label={prompt}>
      {won && (
        <div className="rq-flight" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((i) => (
            <i key={i} style={{ animationDelay: i * 0.065 + 's' }}>
              <Glyph icon="star" />
            </i>
          ))}
        </div>
      )}
      <div className="rq-bubble" aria-live="polite">
        <div className="rq-label">
          {won ? (
            <>
              <Glyph icon="check" /> {es ? '¡Genial!' : 'Great!'} +{gain}
            </>
          ) : (
            prompt
          )}
        </div>
        {won ? (
          <h2>
            <Picture id={answer} />
            {pair(answer)}
          </h2>
        ) : pairs ? (
          <h2 lang={linked === null ? ui : other}>{linked === null ? (es ? 'Elige una imagen' : 'Pick a picture') : words[linked][other]}</h2>
        ) : spell ? (
          <h2>
            <Picture id={answer} />
            <span lang={target}>
              {[...solution].map((c, i) => (
                <b key={i}>{i < picked.length || (help && i === picked.length) ? c : '_'}</b>
              ))}
            </span>
          </h2>
        ) : order ? (
          <h2 lang={target}>
            {answers.map((n, i) => (
              <span key={n} data-solved={i < picked.length}>
                {i > 0 ? ' › ' : ''}
                {words[n][target]}
              </span>
            ))}
          </h2>
        ) : name ? (
          <h2>
            <Picture id={answer} />
            <span lang={other}>{words[answer][other]}</span>
          </h2>
        ) : (
          <h2 lang={target}>{solution}</h2>
        )}
        {!won && (help || preview) && (
          <div className="rq-tip">
            {help ? (
              <>
                {miss !== null && !spell && <><span lang={target}>{words[miss][target]}</span> ≠ </>}
                {pair(answer)}
              </>
            ) : (
              <span lang={other}>{preview}</span>
            )}
          </div>
        )}
      </div>
      <div className="rq-options" role="group" aria-label={prompt}>
        {items.map((n, i) => {
          const id = pairs ? n % words.length : n;
          const marked = picked.includes(id);
          const text = pairs ? n >= words.length : name;
          const guided = help && !marked && (spell ? letters[n] === solution[picked.length] : answer === id);
          return (
            <button
              type="button"
              key={n}
              data-choice={n}
              data-cue={marked ? 'hit' : miss === id && (!pairs || text) ? 'miss' : guided ? 'guide' : ''}
              lang={spell || text ? target : other}
              aria-label={spell ? letters[n] : words[id][text ? target : other]}
              aria-disabled={won || marked}
              data-linked={pairs && n === linked}
              disabled={pairs && text && linked === null}
              onClick={() => pick(n)}
            >
              {spell ? (
                letters[n]
              ) : text ? (
                <span lang={target}>{words[id][target]}</span>
              ) : (
                <Picture id={id} />
              )}
              {!spell && !pairs && <kbd>{i + 1}</kbd>}
              {marked && !spell && (
                <span className="rq-tick">
                  <Glyph icon="check" />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="rq-foot">
        {won ? (
          <strong>
            {!help && chain >= 2
              ? es
                ? '¡Combo triple!'
                : 'Triple combo!'
              : es
                ? '¡Un paso más!'
                : 'One step closer!'}
          </strong>
        ) : (
          <>
            <button type="button" className="rq-chip" disabled={help} onClick={showHint}>
              <Glyph icon="hint" />
              {help ? (es ? 'Sigue la luz' : 'Follow the glow') : es ? 'Pista' : 'Hint'}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
