import type { Language } from '../types';
const text = (en: string, es: string) => ({ en, 'es-MX': es });
export const wordPictures = [
  { id: 'robot', picture: '🤖', word: text('robot', 'robot') },
  { id: 'key', picture: '🔑', word: text('key', 'llave') },
  { id: 'door', picture: '🚪', word: text('door', 'puerta') },
  { id: 'battery', picture: '🔋', word: text('battery', 'batería') },
] as const;
export const languageCards = [
  {
    id: 'robot',
    answer: 'robot',
    phrase: text('Find the robot.', 'Encuentra el robot.'),
    check: false,
    transfer: false,
  },
  {
    id: 'key',
    answer: 'key',
    phrase: text('Find the key.', 'Encuentra la llave.'),
    check: false,
    transfer: false,
  },
  {
    id: 'door',
    answer: 'door',
    phrase: text('Find the door.', 'Encuentra la puerta.'),
    check: false,
    transfer: false,
  },
  {
    id: 'battery',
    answer: 'battery',
    phrase: text('Find the battery.', 'Encuentra la batería.'),
    check: false,
    transfer: false,
  },
  {
    id: 'door-check',
    answer: 'key',
    phrase: text('Bring the key to the door.', 'Lleva la llave a la puerta.'),
    check: true,
    transfer: false,
  },
  {
    id: 'rescue-transfer',
    answer: 'battery',
    phrase: text('The robot needs a battery.', 'El robot necesita una batería.'),
    check: true,
    transfer: true,
  },
] as const;

type Picture = { id: string; picture: string; word: ReturnType<typeof text> };
type Card = {
  id: string;
  answer: string;
  phrase: ReturnType<typeof text>;
  check: boolean;
  transfer: boolean;
};
type Mission = {
  title: ReturnType<typeof text>;
  ending: ReturnType<typeof text>;
  pictures: readonly Picture[];
  cards: readonly Card[];
};
function adventure(
  title: Mission['title'],
  ending: Mission['ending'],
  items: string[][],
  checks: string[][],
): Mission {
  const pictures = items.map(([id, picture, es]) => ({ id, picture, word: text(id, es) }));
  const cards = items.map(([id, , , object]) => ({
    id,
    answer: id,
    phrase: text('Find the ' + id + '.', 'Encuentra ' + object + '.'),
    check: false,
    transfer: false,
  }));
  checks.forEach(([answer, en, es], i) =>
    cards.push({ id: answer + '-check', answer, phrase: text(en, es), check: true, transfer: i === 1 }),
  );
  return { title, ending, pictures, cards };
}
export const rescues = {
  lab: {
    title: text('Robot lab', 'Laboratorio'),
    ending: text('The robot is ready!', '¡El robot está listo!'),
    pictures: wordPictures,
    cards: languageCards,
  },
  ocean: adventure(
    text('Coral bay', 'Bahía coral'),
    text('The turtle is home!', '¡La tortuga llegó a casa!'),
    [
      ['turtle', '🐢', 'tortuga', 'la tortuga'],
      ['boat', '⛵', 'barco', 'el barco'],
      ['shell', '🐚', 'concha', 'la concha'],
      ['fish', '🐟', 'pez', 'el pez'],
    ],
    [
      ['shell', 'Bring the shell to the turtle.', 'Lleva la concha a la tortuga.'],
      ['boat', 'The fish is lost. Which one can we sail?', 'El pez se perdió. ¿En qué podemos navegar?'],
    ],
  ),
  sky: adventure(
    text('Star port', 'Puerto estelar'),
    text('The rocket is back!', '¡El cohete volvió!'),
    [
      ['rocket', '🚀', 'cohete', 'el cohete'],
      ['moon', '🌙', 'luna', 'la luna'],
      ['star', '⭐', 'estrella', 'la estrella'],
      ['planet', '🪐', 'planeta', 'el planeta'],
    ],
    [
      ['moon', 'Fly the rocket to the moon.', 'Lleva el cohete a la luna.'],
      ['star', 'Find the star that lights up the planet.', 'Busca la estrella que ilumina el planeta.'],
    ],
  ),
} satisfies Record<string, Mission>;
export type MissionId = keyof typeof rescues;
export const missionIds = Object.keys(rescues) as MissionId[];
export function choices(mission: Mission, position: number, round: number) {
  const order = [...mission.pictures];
  // Keep a stable layout through hints, retries and reloads.
  let seed = 41 + position * 137 + round * 239;
  for (let i = order.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
export type LanguageResult = { attempts: number; assisted: boolean; correct: boolean; independent: boolean };
export type MissionProgress = {
  round: number;
  position: number;
  feedback: string;
  help: boolean;
  complete: boolean;
  results: Record<string, LanguageResult>;
};
export type LanguageProgress = MissionProgress & {
  extra?: Partial<Record<'ocean' | 'sky', MissionProgress>>;
  active?: MissionId;
};
export function missionProgress(p: LanguageProgress, id: MissionId): MissionProgress {
  return id === 'lab' ? p : (p.extra?.[id] ?? freshLanguageProgress());
}
export function saveMission(p: LanguageProgress, id: MissionId, action: LanguageAction): LanguageProgress {
  const next = languageTransition(missionProgress(p, id), action, rescues[id]);
  return id === 'lab'
    ? { ...p, ...next, active: id }
    : { ...p, active: id, extra: { ...p.extra, [id]: next } };
}
export function checkCount(p?: LanguageProgress) {
  return p
    ? missionIds.reduce(
        (count, id) =>
          count + Object.values(missionProgress(p, id).results).filter((r) => r.independent).length,
        0,
      )
    : 0;
}
export type LanguageAction =
  | { type: 'answer'; item: string; answer: string }
  | { type: 'help' | 'next' | 'retry' | 'replay'; item: string };
export const freshLanguageProgress = (): LanguageProgress => ({
  round: 0,
  position: 0,
  feedback: '',
  help: false,
  complete: false,
  results: {},
});
export function languageTransition(
  p: MissionProgress,
  a: LanguageAction,
  mission: Mission = rescues.lab,
): MissionProgress {
  const card = mission.cards[p.position];
  if (!card || a.item !== card.id) return p;
  if (a.type === 'replay')
    return p.complete
      ? { ...p, round: (p.round + 1) % 10000, position: 0, feedback: '', help: false, complete: false }
      : p;
  if (p.complete) return p;
  const prior = p.results[card.id] ?? { attempts: 0, assisted: false, correct: false, independent: false };
  if (a.type === 'next')
    return prior.correct && p.feedback
      ? { ...p, position: Math.min(5, p.position + 1), feedback: '', help: false, complete: p.position === 5 }
      : p;
  if (a.type === 'retry') return p.feedback && !prior.correct ? { ...p, feedback: '' } : p;
  if (p.feedback) return p;
  if (a.type === 'help')
    return { ...p, help: true, results: { ...p.results, [card.id]: { ...prior, assisted: true } } };
  if (a.type !== 'answer' || !mission.pictures.some((w) => w.id === a.answer)) return p;
  const correct = a.answer === card.answer,
    assisted = prior.assisted || prior.attempts > 0 || !correct;
  return {
    ...p,
    feedback: a.answer,
    results: {
      ...p.results,
      [card.id]: {
        attempts: Math.min(99, prior.attempts + 1),
        assisted,
        correct,
        independent: prior.independent || (card.check && correct && !assisted),
      },
    },
  };
}
function normalizeMission(raw: unknown, mission: Mission): MissionProgress {
  const p = freshLanguageProgress();
  if (!raw || typeof raw !== 'object') return p;
  const r = raw as Partial<LanguageProgress>;
  if (Number.isInteger(r.position) && r.position! >= 0 && r.position! < 6) p.position = r.position!;
  if (Number.isInteger(r.round) && r.round! > 0 && r.round! < 10000) p.round = r.round!;
  for (const card of mission.cards) {
    const v = r.results?.[card.id];
    if (!v || typeof v !== 'object') continue;
    const attempts = Number.isInteger(v.attempts) && v.attempts >= 0 ? Math.min(99, v.attempts) : 0;
    p.results[card.id] = {
      attempts,
      assisted: v.assisted === true || attempts > 1,
      correct: v.correct === true && attempts > 0,
      independent: card.check && v.independent === true && attempts > 0,
    };
  }
  p.help = r.help === true;
  if (mission.pictures.some((w) => w.id === r.feedback) && p.results[mission.cards[p.position].id]?.attempts)
    p.feedback = r.feedback!;
  if (p.help) {
    const id = mission.cards[p.position].id;
    p.results[id] = {
      ...(p.results[id] ?? { attempts: 0, correct: false, independent: false }),
      assisted: true,
    };
  }
  p.complete = r.complete === true && p.position === 5 && p.results[mission.cards[5].id]?.correct === true;
  return p;
}
export function normalizeLanguageProgress(raw: unknown): LanguageProgress {
  const p: LanguageProgress = normalizeMission(raw, rescues.lab);
  const r = raw as Partial<LanguageProgress> | null;
  if (r?.active && missionIds.includes(r.active)) p.active = r.active;
  for (const id of ['ocean', 'sky'] as const)
    if (r?.extra?.[id]) p.extra = { ...p.extra, [id]: normalizeMission(r.extra[id], rescues[id]) };
  return p;
}
export type LanguageSaves = Record<Language, LanguageProgress>;
