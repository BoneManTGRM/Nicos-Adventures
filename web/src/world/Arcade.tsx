import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import type { LocalProfile } from '../types';
import type { Announce, UpdateProfile } from './common';
import { learningLabEnabled } from '../learning/enabled';
import { FRIENDLY_DUEL_ID } from './friendlyDuel';
import { ArcadeCollection, ArcadeQuiz, type ArcadeView } from './ArcadeCollection';
import { NicoVolcanCupEntry, nicoVolcanCupUrl } from './NicoVolcanCupEntry';
import './monster-entry.css';
import './signal-run.css';
import './playable-world.css';
import './friends-map.css';
import './arcade-shelf.css';

const FriendsMap = lazy(() => import('./FriendsMap').then(module => ({ default: module.FriendsMap })));
const FriendlyDuel = lazy(() => import('./FriendlyDuel').then(module => ({ default: module.FriendlyDuel })));
const StarTagArcade = lazy(() => import('./StarTagArcade').then(module => ({ default: module.StarTagArcade })));
const SignalRun = lazy(() => import('./SignalRun').then(module => ({ default: module.SignalRun })));
const MonsterRift = lazy(() => import('./MonsterRift').then(module => ({ default: module.MonsterRift })));
const RescueQuest = lazy(() => import('../learning/RescueQuest'));
const LearningArcade = lazy(() => import('../learning/LearningArcade').then(module => ({ default: module.LearningArcade })));
const MonsterGarage = lazy(() => import('../creativeGames/MonsterGarage'));
const RainbowKingdom = lazy(() => import('../creativeGames/RainbowKingdom'));

const links = new Map([
  ['monster-rift','monster-rift'],
  ['friends-map', 'friends-map'],
  ['monster-garage', 'monster-garage'], ['rainbow-kingdom', 'rainbow-kingdom'],
]);

export function Arcade(props: { profile: LocalProfile; update: UpdateProfile; announce: Announce }) {
  const { profile, announce } = props;
  const es = profile.language === 'es-MX';
  const [game, setGame] = useState(() => {
    if (typeof window === 'undefined') return null;
    const query = new URLSearchParams(window.location.search);
    const play = query.get('play');
    if (play === 'number-dash') return query.get('mode') === 'math' ? 'signal-run' : 'nico-volcan-cup';
    return links.get(play ?? '') ?? null;
  });
  const [view, setView] = useState<ArcadeView>({ filter: 'all', query: '', classicOpen: false, detailed: false });
  const origin = useRef<{ trigger: string; y: number } | null>(null);

  // Replace the legacy deep link so Back never bounces through the redirect.
  useLayoutEffect(() => {
    if (game === 'nico-volcan-cup') window.location.replace(nicoVolcanCupUrl(es));
  }, [game, es]);

  // Mount only the chosen game. Returning keeps the same view, even deep in the classics.
  useLayoutEffect(() => {
    if (game) window.scrollTo(0, 0);
    else if (origin.current) {
      const { trigger, y } = origin.current;
      window.scrollTo(0, y);
      document.getElementById(trigger)?.focus({ preventScroll: true });
      origin.current = null;
    }
  }, [game]);

  function setRoute(play: string | null) {
    const url = new URL(window.location.href);
    if (play) {
      url.searchParams.set('play', play);
      if (play === 'number-dash') url.searchParams.set('mode', 'math');
    } else {
      if (url.searchParams.get('play') === 'number-dash') url.searchParams.delete('mode');
      url.searchParams.delete('play');
    }
    window.history.replaceState(null, '', url);
  }

  function open(id: string, title: string) {
    origin.current = { trigger: 'arcade-play-' + id.replaceAll(' ', '-'), y: window.scrollY };
    setRoute(id === 'signal-run' ? 'number-dash' : null);
    setGame(id);
    announce(es ? `Juego abierto: ${title}.` : `Game opened: ${title}.`);
  }

  function close() {
    setRoute(null);
    setGame(null);
  }

  if (!game) return (
    <ArcadeCollection profile={profile} open={open} view={view}
      updateView={changes => setView(current => ({ ...current, ...changes }))} />
  );

  function play(game: string) {
    switch (game) {
      case 'monster-garage': return <MonsterGarage key={profile.id} close={close} />;
      case 'rainbow-kingdom': return <RainbowKingdom key={profile.id} close={close} />;
      case 'monster-rift': return <MonsterRift {...props} close={close} />;
      case 'friends-map': return <FriendsMap key={profile.id} {...props} close={close} />;
      case 'star-tag': return <StarTagArcade {...props} close={close} />;
      case 'nico-volcan-cup': return <NicoVolcanCupEntry es={es} />;
      case 'signal-run': return <SignalRun {...props} close={close} />;
      case FRIENDLY_DUEL_ID: return <FriendlyDuel {...props} close={close} />;
      case 'word-rescue':
        if (learningLabEnabled) return <RescueQuest key={profile.id} close={close} fromArcade />;
        break;
      case 'word-match':
      case 'sentence-builder':
        if (learningLabEnabled) return <LearningArcade key={profile.id} game={game} close={close} />;
    }
    return <ArcadeQuiz {...props} activeGame={game} close={close} />;
  }
  return <Suspense fallback={<div className="fw-empty" role="status">{es ? 'Preparando el juego…' : 'Loading game…'}</div>}>
    {play(game)}
  </Suspense>;
}
