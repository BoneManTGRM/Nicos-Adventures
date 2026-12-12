import { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../app/AppStoreContext';
import { cancelNarration } from '../nico/speechCoordinator';
import { normalizeProgress } from './engine';
import {
  freshLanguageProgress,
  missionProgress,
  saveMission,
  choices,
  missionIds,
  rescues,
  type LanguageAction,
  type MissionId,
} from './languageRescue';
import { Journey, Icon } from './RescueArt';
import type { Language } from '../types';
import './word-rescue.css';

function Signal({
  phrase,
  meaning,
  es,
  target,
  finish,
}: {
  phrase: string;
  meaning: string;
  es: boolean;
  target: Language;
  finish: () => void;
}) {
  const words = phrase.split(' ');
  const [picked, setPicked] = useState<number[]>([]),
    [hint, setHint] = useState(false);
  const solved = picked.length === words.length;
  const order = words.map((_, i) => i).sort((i, j) => ((i * 5 + 3) % 7) - ((j * 5 + 3) % 7));
  return (
    <div className="wr-signal">
      <h3>{es ? 'Arma el mensaje' : 'Rebuild the message'}</h3>
      <p>{meaning}</p>
      <div className="wr-line" lang={target} aria-live="polite">
        {picked.map((i) => words[i]).join(' ')}
        {!solved && ' ___'}
      </div>
      {solved ? (
        <button type="button" className="fw-primary" onClick={finish}>
          {es ? '¡Enviar mensaje!' : 'Send message!'}
        </button>
      ) : (
        <>
          <div lang={target}>
            {order.map((i) => (
              <button
                type="button"
                key={i}
                disabled={picked.includes(i)}
                onClick={() => {
                  if (words[i] === words[picked.length]) {
                    setPicked([...picked, i]);
                    setHint(false);
                  } else setHint(true);
                }}
              >
                {words[i]}
              </button>
            ))}
          </div>
          <p role="status">
            {hint
              ? (es ? 'Sigue con ' : 'Next word is ') + words[picked.length]
              : es
                ? 'Toca las palabras en orden.'
                : 'Tap the words in order.'}
          </p>
        </>
      )}
    </div>
  );
}

export function LanguageRescue() {
  const { profile, commitProfile } = useAppStore(),
    ui = profile.language,
    es = ui === 'es-MX';
  const progress = normalizeProgress(profile.learningLab);
  const target = progress.wordTarget ?? (es ? 'en' : 'es-MX');
  const [ready, setReady] = useState(''),
    [signal, setSignal] = useState(0);
  const book = progress.languageRescue?.[target] ?? freshLanguageProgress();
  const id = book.active ?? 'lab',
    mission = rescues[id],
    p = missionProgress(book, id);
  const card = mission.cards[p.position],
    word = mission.pictures.find((w) => w.id === card.answer)!;
  const result = p.results[card.id],
    answered = !!p.feedback,
    correct = answered && result?.correct;
  const learning = !card.check && ready !== card.id && !answered;
  const steps = p.complete ? 6 : p.position + Number(correct);
  const prompt = useRef<HTMLDivElement>(null);
  useEffect(() => {
    cancelNarration();
    return () => cancelNarration();
  }, []);
  function focusPrompt() {
    requestAnimationFrame(() => prompt.current?.focus({ preventScroll: false }));
  }
  function send(action: LanguageAction | MissionId) {
    cancelNarration();
    const fingerprint = JSON.stringify(progress);
    if (typeof action === 'string' || action.type === 'replay') {
      setReady('');
      setSignal(0);
    }
    commitProfile((c) => {
      const current = normalizeProgress(c.learningLab);
      if (c.id !== profile.id || JSON.stringify(current) !== fingerprint) return c;
      const saves = current.languageRescue ?? {
        en: freshLanguageProgress(),
        'es-MX': freshLanguageProgress(),
      };
      const next =
        typeof action === 'string'
          ? { ...saves[target], active: action }
          : saveMission(saves[target], id, action);
      return {
        ...c,
        learningLab: { ...current, wordTarget: target, languageRescue: { ...saves, [target]: next } },
      };
    });
    if (typeof action !== 'string' && action.type !== 'help') focusPrompt();
  }
  const next = missionIds[(missionIds.indexOf(id) + 1) % missionIds.length];
  const message = mission.cards[signal + 3];
  return (
    <section
      className="learning-station language-rescue"
      data-mission={id}
      aria-label={es ? 'Rescate de palabras' : 'Word rescue'}
    >
      <div
        className="wr-languages"
        role="group"
        aria-label={es ? 'Idioma para aprender' : 'Language to learn'}
      >
        {(['en', 'es-MX'] as const).map((lang) => (
          <button
            type="button"
            key={lang}
            aria-pressed={target === lang}
            onClick={() => {
              cancelNarration();
              setReady('');
              setSignal(0);
              commitProfile((c) =>
                c.id === profile.id
                  ? { ...c, learningLab: { ...normalizeProgress(c.learningLab), wordTarget: lang } }
                  : c,
              );
            }}
          >
            {lang === 'en'
              ? es
                ? 'Aprender inglés'
                : 'Learn English'
              : es
                ? 'Aprender español'
                : 'Learn Spanish'}
          </button>
        ))}
      </div>
      <div className="wr-missions">
        {missionIds.map((m) => (
          <button type="button" key={m} aria-pressed={m === id} onClick={() => send(m)}>
            <Icon id={rescues[m].pictures[0].id} />
            {rescues[m].title[ui]} {missionProgress(book, m).complete ? '✓' : ''}
          </button>
        ))}
      </div>
      <Journey mission={id} steps={steps} hero={mission.pictures[0].id} />
      <div ref={prompt} className="wr-prompt" tabIndex={-1}>
        {p.complete ? (
          <div className="wr-end">
            {signal === 1 || signal === 2 ? (
              <Signal
                key={signal}
                target={target}
                phrase={message.phrase[target]}
                meaning={message.phrase[ui]}
                es={es}
                finish={() => setSignal(signal + 1)}
              />
            ) : (
              <>
                <h3>{signal === 3 ? (es ? '¡Mensajes enviados!' : 'Messages sent!') : mission.ending[ui]}</h3>
                <p>
                  {es ? 'Comprobaciones sin ayuda' : 'Unassisted checks'} ·{' '}
                  {Object.values(p.results).filter((r) => r.independent).length} / 2
                </p>
                <div className="wr-collection">
                  {mission.pictures.map((w) => (
                    <span key={w.id} lang={target}>
                      <Icon id={w.id} />
                      {w.word[target]}
                    </span>
                  ))}
                </div>
                <button type="button" className="fw-primary" onClick={() => setSignal(1)}>
                  {es ? 'Extra · Arma dos mensajes' : 'Bonus · Build two messages'}
                </button>
                <button type="button" onClick={() => send(next)}>
                  {rescues[next].title[ui]} →
                </button>
                <button type="button" onClick={() => send({ type: 'replay', item: card.id })}>
                  {es ? 'Jugar otra vez' : 'Play again'}
                </button>
              </>
            )}
          </div>
        ) : (
          <>
            <p className="learning-stage">
              {p.position + 1} / 6 ·{' '}
              {card.check
                ? es
                  ? 'DESCIFRA EL MENSAJE'
                  : 'DECODE THE MESSAGE'
                : es
                  ? 'DESCUBRE UNA PALABRA'
                  : 'DISCOVER A WORD'}
            </p>
            {learning ? (
              <div className="wr-learn" key={card.id}>
                <Icon id={word.id} />
                <div>
                  <h3 lang={target}>{word.word[target]}</h3>
                  {target !== ui && word.word[target] !== word.word[ui] && <strong>{word.word[ui]}</strong>}
                  <p lang={target}>{card.phrase[target]}</p>
                  <button
                    type="button"
                    className="fw-primary"
                    onClick={() => {
                      setReady(card.id);
                      focusPrompt();
                    }}
                  >
                    {es ? 'Buscar la imagen' : 'Find the picture'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h3 lang={target}>{card.phrase[target]}</h3>
                {answered && (
                  <div className="learning-feedback" role="status" data-success={correct}>
                    <Icon id={word.id} />
                    <div>
                      <strong>
                        {correct
                          ? es
                            ? '¡Lo encontraste!'
                            : 'You found it!'
                          : (es ? 'Elegiste ' : 'You chose ') +
                            mission.pictures.find((w) => w.id === p.feedback)?.word[ui] +
                            '.'}
                      </strong>
                      <p>
                        <b lang={target}>{word.word[target]}</b>
                        {target !== ui && word.word[target] !== word.word[ui] && ' = ' + word.word[ui]} ·{' '}
                        {card.phrase[ui]}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="fw-primary"
                      onClick={() => send({ type: correct ? 'next' : 'retry', item: card.id })}
                    >
                      {correct ? (es ? 'Continuar' : 'Continue') : es ? 'Volver a buscar' : 'Look again'}
                    </button>
                  </div>
                )}
                <div className="language-picture-choices">
                  {choices(mission, p.position, p.round).map((w) => (
                    <button
                      type="button"
                      key={w.id}
                      disabled={answered}
                      data-mark={answered && w.id === word.id ? 'yes' : p.feedback === w.id ? 'retry' : ''}
                      aria-label={w.word[ui]}
                      data-word-answer={w.id}
                      onClick={() => send({ type: 'answer', item: card.id, answer: w.id })}
                    >
                      <Icon id={w.id} />
                      {target !== ui && w.word[ui]}
                    </button>
                  ))}
                </div>
                {!answered &&
                  (p.help ? (
                    <p className="learning-hint" role="status">
                      <Icon id={word.id} /> {word.word[target]} · {card.phrase[ui]}
                    </p>
                  ) : (
                    <button type="button" onClick={() => send({ type: 'help', item: card.id })}>
                      {es ? 'Mostrar significado (con ayuda)' : 'Show meaning (with help)'}
                    </button>
                  ))}
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
