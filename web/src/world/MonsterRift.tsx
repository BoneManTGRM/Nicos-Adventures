import { useCallback, useEffect, useRef, useState } from 'react';
import type { LocalProfile, MonsterRecord } from '../types';
import { ui } from '../i18n/core';
import { optionLabel } from '../i18n/display';
import type { Announce, UpdateProfile } from './common';
import { MonsterStage } from '../FeatureArt';
import { completeOnce } from './progression';
import { createRift, pauseRift, powerKind, RIFT_SAMPLE, stepRift } from '../game/monsterRift';
import type { Charm, RiftInput, RiftState } from '../game/monsterRift';
import { drawRift, releaseRiftArt } from '../game/monsterRiftRenderer';
import rivals from '../assets/atlas/rift-enemies.webp';
import hatchlings from '../assets/atlas/rift-hatchlings.webp';
import './monster-rift.css';
import './monster-clean-stage.css';
const empty = (): RiftInput => ({ x: 0, y: 0, fire: false, power: false });
const stateView = (s: RiftState) => ({
  status: s.status,
  health: Math.round(s.health),
  level: s.level,
  score: s.score,
  rescued: s.rescued,
  waiting: s.pickups.flatMap((p) => (p.kind === 'baby' ? [p.frame] : [])),
  enemies: s.enemies.length,
  cooldown: Math.ceil(s.powerCooldown),
  portal: s.portal,
  combo: s.combo,
  bestCombo: s.bestCombo,
  surge: Math.ceil(s.surge),
  charm: s.charm,
  eclipse: s.eclipse,
});
export function MonsterRift({
  profile,
  update,
  announce,
  close,
  initialMonster,
}: {
  profile: LocalProfile;
  update: UpdateProfile;
  announce: Announce;
  close: () => void;
  initialMonster?: MonsterRecord;
}) {
  const es = profile.language === 'es-MX',
    roster = initialMonster
      ? [initialMonster, ...profile.monsters.filter((m) => m.id !== initialMonster.id)]
      : profile.monsters.length
        ? profile.monsters
        : [RIFT_SAMPLE];
  const [selected, setSelected] = useState<MonsterRecord>(() => roster[0]),
    [generation, setGeneration] = useState(0),
    [view, setView] = useState(() => stateView(createRift()));
  const charms: Record<Charm, string[]> = es
    ? {
        prism: ['✦ Prisma', 'Triple destello cada tres tiros'],
        bloom: ['♥ Flora', 'Atrae gemas y recupera 18 de vida por rescate'],
        comet: ['➤ Cometa', 'Corre más y encadena combos de 5 s'],
      }
    : {
        prism: ['✦ Prism', 'Every third spark splits into three'],
        bloom: ['♥ Bloom', 'Draw in gems and heal 18 per rescue'],
        comet: ['➤ Comet', 'Move faster and keep combos for 5s'],
      };
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const stick = useRef<HTMLDivElement>(null);
  const [eclipse, setEclipse] = useState(false);
  const sim = useRef(createRift()),
    input = useRef(empty()),
    keys = useRef(new Set<string>()),
    touch = useRef({ x: 0, y: 0, fire: false }),
    queued = useRef({ fire: false, power: false });
  const canvas = useRef<HTMLCanvasElement>(null),
    stage = useRef<HTMLDivElement>(null),
    avatar = useRef<HTMLDivElement>(null),
    region = useRef<HTMLElement>(null),
    controller = useRef({ wake: () => {}, cancel: () => {} }),
    saved = useRef(false);
  const latest = useRef({ profile, update, announce, selected });
  latest.current = { profile, update, announce, selected };
  const sync = useCallback(
    () =>
      setView((old) => {
        const next = stateView(sim.current);
        return JSON.stringify(old) === JSON.stringify(next) ? old : next;
      }),
    [],
  );
  const clear = useCallback(() => {
    drag.current = null;
    if (stick.current) stick.current.hidden = true;
    input.current = empty();
    keys.current.clear();
    touch.current = { x: 0, y: 0, fire: false };
    queued.current = { fire: false, power: false };
  }, []);
  const save = useCallback(() => {
    const s = sim.current;
    if (saved.current || s.score === 0) return;
    saved.current = true;
    const p = latest.current.profile,
      key = `monster-rift:${s.eclipse ? 'eclipse:' : ''}${latest.current.selected.id}`;
    let next: LocalProfile = {
      ...p,
      arcadeScores: {
        ...p.arcadeScores,
        [key]: Math.max(p.arcadeScores[key] ?? 0, s.score),
        'monster-rift': Math.max(p.arcadeScores['monster-rift'] ?? 0, s.score),
      },
    };
    if (s.status === 'won')
      next = completeOnce(next, `arcade:monster-rift:complete:${latest.current.selected.id}`, 3).profile;
    latest.current.profile = next;
    latest.current.update(next);
  }, []);
  const pause = useCallback(() => {
    clear();
    pauseRift(sim.current);
    controller.current.cancel();
    sync();
  }, [clear, sync]);
  useEffect(() => {
    document.body.classList.add('monster-rift-open');
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.classList.remove('monster-rift-open');
      document.body.style.overflow = previous;
    };
  }, []);
  useEffect(() => {
    let active = true,
      timer = 0,
      frame = 0,
      last = 0,
      frames = 0,
      w = 960,
      h = 640;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)'),
      c = canvas.current!,
      ctx = c.getContext('2d', { alpha: false });
    if (!ctx) return;
    const atlas = new Image(),
      babies = new Image();
    const cancel = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      timer = frame = 0;
    };
    const paint = () => {
      if (!active) return;
      const s = sim.current,
        view = drawRift(ctx, s, w, h, reduced.matches, atlas, babies),
        rect = stage.current!.getBoundingClientRect();
      const sx = rect.width / w,
        sy = rect.height / h;
      if (avatar.current) {
        const node = avatar.current;
        node.style.left = `${(s.player.x - view.x) * view.scale * sx}px`;
        node.style.top = `${(s.player.y - view.y) * view.scale * sy}px`;
        node.style.transform = `translate(-50%,-80%) scale(${view.scale * sx}) scaleX(${s.facing})`;
      }
      Object.assign(c.dataset, {
        frames: String(++frames),
        shots: String(s.shotsFired),
        traveled: s.traveled.toFixed(2),
        powerUses: String(s.powerUses),
        renderer: 'canvas2d',
        frameCap: '30',
      });
    };
    const wake = () => {
      if (!active || document.hidden || timer || frame) return;
      timer = window.setTimeout(
        () => {
          timer = 0;
          frame = requestAnimationFrame(tick);
        },
        Math.max(0, 34 - (performance.now() - last)),
      );
    };
    const tick = () => {
      frame = 0;
      if (!active || document.hidden) return;
      const now = performance.now();
      if (last && now - last < 1000 / 30) {
        wake();
        return;
      }
      const s = sim.current,
        k = keys.current,
        t = touch.current,
        shots = s.shotsFired;
      input.current = {
        x: Number(k.has('KeyD') || k.has('ArrowRight')) - Number(k.has('KeyA') || k.has('ArrowLeft')) + t.x,
        y: Number(k.has('KeyS') || k.has('ArrowDown')) - Number(k.has('KeyW') || k.has('ArrowUp')) + t.y,
        fire: (!!drag.current && s.enemies.length > 0) || k.has('Space') || t.fire || queued.current.fire,
        power: queued.current.power,
      };
      queued.current.power = false;
      stepRift(
        s,
        input.current,
        last ? (now - last) / 1000 : 1 / 30,
        latest.current.selected.power,
        latest.current.selected.evolutionTier ?? 1,
      );
      last = now;
      if (s.shotsFired > shots) queued.current.fire = false;
      paint();
      sync();
      if (s.status === 'playing') wake();
      else if (s.status === 'won' || s.status === 'rest') {
        clear();
        save();
        latest.current.announce(
          s.status === 'won'
            ? es
              ? '¡Rescate completo!'
              : 'Rescue complete!'
            : es
              ? 'Recarga y prueba de nuevo.'
              : 'Recharge and try again.',
        );
      }
    };
    const resize = () => {
      const r = stage.current!.getBoundingClientRect(),
        ratio = Math.min(1, 1024 / Math.max(1, r.width), 640 / Math.max(1, r.height));
      // Keep camera bounds independent from the physical pixels used for detailed sprites.
      w = Math.max(1, Math.round(r.width * ratio));
      h = Math.max(1, Math.round(r.height * ratio));
      const density = Math.min(2, Math.max(1, window.devicePixelRatio) / ratio, 1536 / Math.max(w, h));
      c.width = Math.round(w * density);
      c.height = Math.round(h * density);
      paint();
    };
    atlas.onload = () => {
      if (active) paint();
    };
    babies.onload = atlas.onload;
    babies.src = hatchlings;
    atlas.src = rivals;
    const observer = new ResizeObserver(resize);
    observer.observe(stage.current!);
    resize();
    controller.current = { wake, cancel };
    const down = (e: KeyboardEvent) => {
      if (!region.current?.contains(document.activeElement)) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        pause();
        return;
      }
      if (sim.current.status !== 'playing' || (e.target as HTMLElement)?.matches('input,select,textarea'))
        return;
      if (
        ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
          e.code,
        ) ||
        (e.code === 'Space' && e.target === c)
      ) {
        e.preventDefault();
        keys.current.add(e.code);
      }
      if (e.code === 'KeyE' && !e.repeat) {
        e.preventDefault();
        queued.current.power = true;
      }
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code),
      hidden = () => {
        if (document.hidden) pause();
      };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      active = false;
      cancel();
      observer.disconnect();
      clear();
      atlas.onload = babies.onload = null;
      releaseRiftArt();
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', hidden);
      controller.current = { wake: () => {}, cancel: () => {} };
    };
  }, [generation, clear, pause, sync, save, es]);
  const start = (reset = false) => {
    clear();
    if (reset || eclipse !== sim.current.eclipse || ['won', 'rest'].includes(sim.current.status)) {
      sim.current = createRift(sim.current.charm, eclipse);
      saved.current = false;
    }
    sim.current.status = 'playing';
    sync();
    canvas.current?.focus({ preventScroll: true });
    controller.current.wake();
  };
  const choose = (id: string) => {
    const monster = roster.find((m) => m.id === id);
    if (!monster) return;
    clear();
    setSelected(monster);
    sim.current = createRift(sim.current.charm, sim.current.eclipse);
    saved.current = false;
    setGeneration((n) => n + 1);
    sync();
  };
  const pulseTimers = useRef<number[]>([]);
  useEffect(() => () => pulseTimers.current.forEach(clearTimeout), []);
  const playing = view.status === 'playing',
    names = es
      ? ['Cueva de cristal', 'Jardín lunar', 'Ciudadela del cielo']
      : ['Crystal Cove', 'Moon Garden', 'Sky Citadel'];
  const stopDrag = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    touch.current.x = touch.current.y = 0;
    if (stick.current) stick.current.hidden = true;
  };

  const finished = view.status === 'won' || view.status === 'rest';
  const firstBaby = (view.level - 1) * 3;
  const portraits = finished
    ? Array.from({ length: 9 }, (_, i) => i).filter((i) => i < firstBaby + 3 && !view.waiting.includes(i))
    : [firstBaby, firstBaby + 1, firstBaby + 2];
  const objective = view.portal
    ? es
      ? '¡Portal abierto! Ve hacia arriba.'
      : 'Portal open! Head up.'
    : view.surge
      ? (es ? '¡Destello rápido! ' : 'Rapid sparks! ') + view.surge + 's'
      : (view.eclipse ? '☾ ' : '') +
        names[view.level - 1] +
        ' · ' +
        (view.enemies
          ? view.enemies === 1
            ? es ? '1 rival' : '1 enemy'
            : view.enemies + (es ? ' rivales' : ' enemies')
          : es
            ? 'Busca las crías'
            : 'Find the hatchlings');
  return (
    <section
      className="monster-rift"
      ref={region}
      aria-label={es ? 'Rescate del portal monstruoso' : 'Monster Rift Rescue'}
      data-eclipse={view.eclipse}
      data-rift-status={view.status}
      data-rift-level={view.level}
      data-rift-monster={selected.id}
    >
      <header className="monster-rift__header">
        <button
          type="button"
          onClick={() => {
            pause();
            save();
            close();
          }}
        >
          ← {es ? 'Volver' : 'Back'}
        </button>
        <strong>{es ? 'Rescate monstruoso' : 'Monster Rift Rescue'}</strong>
        <button type="button" disabled={!playing} onClick={pause}>
          {es ? 'Pausa' : 'Pause'} Ⅱ
        </button>
      </header>
      <div className="monster-rift__hud">
        <span className="rift-life" style={{ backgroundSize: view.health + '% 100%' }}>
          ♥ {view.health}
        </span>
        <span>★ {view.score}</span>
        <span>
          {es ? 'Rescates' : 'Rescued'} {view.rescued}/9
        </span>
        <span>{view.level}/3</span>
        {(playing || view.status === 'paused') && <small className="rift-task">{objective}</small>}
        {view.combo > 1 && <b>×{view.combo}</b>}
      </div>
      <div className="monster-rift__playfield" ref={stage}>
        <canvas
          ref={canvas}
          onPointerDown={(e) => {
            if (!playing || drag.current || e.button !== 0) return;
            const node = e.currentTarget,
              rect = node.getBoundingClientRect();
            node.focus({ preventScroll: true });
            node.setPointerCapture(e.pointerId);
            drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
            if (stick.current) {
              const el = stick.current;
              el.hidden = false;
              el.style.left = e.clientX - rect.left + 'px';
              el.style.top = e.clientY - rect.top + 'px';
              el.style.setProperty('--dx', '0px');
              el.style.setProperty('--dy', '0px');
            }
          }}
          onPointerMove={(e) => {
            const start = drag.current;
            if (!start || start.id !== e.pointerId) return;
            const dx = e.clientX - start.x,
              dy = e.clientY - start.y,
              d = Math.hypot(dx, dy),
              scale = d < 5 ? 0 : 1 / Math.max(34, d);
            touch.current.x = dx * scale;
            touch.current.y = dy * scale;
            stick.current?.style.setProperty('--dx', dx * scale * 32 + 'px');
            stick.current?.style.setProperty('--dy', dy * scale * 32 + 'px');
          }}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          onLostPointerCapture={stopDrag}
          tabIndex={0}
          data-testid="rift-canvas"
          aria-label={
            es
              ? 'Arena. Usa las flechas para moverte, la barra espaciadora para lanzar destellos y E para usar tu poder.'
              : 'Arena. Arrows to move, Space to launch, E for power.'
          }
        />
        <div ref={stick} hidden className="rift-stick" aria-hidden="true" />
        <div ref={avatar} className="monster-rift__avatar" aria-hidden="true">
          <MonsterStage monster={selected} />
        </div>
        {!playing && (
          <div className="monster-rift__overlay">
            <div className="rift-panel">
              <small>{finished ? (es ? 'RESULTADOS' : 'RUN RESULTS') : names[view.level - 1]}</small>
              {view.status === 'ready' && (
                <div className="rift-duel" aria-hidden="true">
                  <div className="rift-portrait">
                    <div className="monster-rift__avatar">
                      <MonsterStage monster={selected} />
                    </div>
                  </div>
                  <strong>VS</strong>
                  <div className="rift-rivals">
                    {(eclipse ? [5, 1, 7] : [4, 2, 6]).map((frame) => (
                      <span
                        key={frame}
                        style={{
                          backgroundImage: 'url(' + rivals + ')',
                          backgroundPosition: ((frame % 4) * 100) / 3 + '% ' + (frame >= 4 ? '100%' : '0%'),
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <h2>
                {view.status === 'won'
                  ? es
                    ? '¡Los nueve están a salvo!'
                    : 'All nine are safe!'
                  : view.status === 'rest'
                    ? es
                      ? 'Un descanso de héroe'
                      : 'A hero’s breather'
                    : view.status === 'paused'
                      ? es
                        ? 'Aventura en pausa'
                        : 'Adventure paused'
                      : es
                        ? '¡Abre el portal!'
                        : 'Open the rift!'}
              </h2>
              {portraits.length > 0 && (
                <div className="rift-nursery" data-finished={finished}>
                  <div className="rift-babies" aria-hidden="true">
                    {portraits.map((frame) => (
                      <span
                        key={frame}
                        data-saved={!view.waiting.includes(frame)}
                        style={{
                          backgroundImage: 'url(' + hatchlings + ')',
                          backgroundPosition: (frame % 3) * 50 + '% ' + Math.floor(frame / 3) * 50 + '%',
                        }}
                      />
                    ))}
                  </div>
                  {!finished && (
                    <strong>
                      {view.waiting.length
                        ? es
                          ? '♥ Acércate a cada cría para rescatarla.'
                          : '♥ Move close to each baby to rescue it.'
                        : es
                          ? '¡Las tres crías están a salvo!'
                          : 'All three babies are safe!'}
                    </strong>
                  )}
                </div>
              )}
              {finished ? (
                <p>
                  ★ {view.score} · {view.rescued}/9 {es ? 'rescates' : 'rescued'} ·{' '}
                  {es ? 'Mejor combo' : 'Best combo'} ×{view.bestCombo}
                </p>
              ) : (
                <p>
                  {es
                    ? 'Arrastra para moverte y lanzar destellos. Rescata a las tres crías y vence a los rivales para abrir el portal.'
                    : 'Drag to move and fire. Rescue all three and defeat the enemies to open the portal.'}
                </p>
              )}
              {view.status !== 'paused' && (
                <>
                  <div
                    className="rift-charms"
                    role="group"
                    aria-label={es ? 'Elige un amuleto' : 'Pick a charm'}
                  >
                    {(Object.keys(charms) as Charm[]).map((key) => (
                      <button
                        type="button"
                        key={key}
                        aria-pressed={key === view.charm}
                        onClick={() => {
                          sim.current.charm = key;
                          sync();
                        }}
                      >
                        {charms[key][0]}
                      </button>
                    ))}
                  </div>
                  <p className="rift-perk" aria-live="polite">
                    {charms[view.charm][1]}
                  </p>
                </>
              )}
              {view.status === 'ready' && roster.length > 1 && (
                <label>
                  {es ? 'Elige tu monstruo' : 'Choose your monster'}
                  <select value={selected.id} onChange={(e) => choose(e.target.value)}>
                    {roster.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} · {optionLabel(m.body, profile.language)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <p className="monster-rift__identity">
                {selected.name} · {selected.power === 'Friendship' ? ui.friendship[profile.language] : optionLabel(selected.power, profile.language)}
              </p>{' '}
              {view.status !== 'paused' && (
                <button
                  type="button"
                  className="rift-eclipse"
                  aria-pressed={eclipse}
                  onClick={() => setEclipse(!eclipse)}
                >
                  {eclipse ? '☑' : '☐'}{' '}
                  {es ? 'Eclipse · Más rivales, más velocidad' : 'Eclipse · More enemies, faster attacks'}
                </button>
              )}
              <button
                type="button"
                className="monster-rift__start"
                data-testid="rift-start"
                onClick={() => start()}
              >
                {view.status === 'paused'
                  ? es
                    ? 'Continuar'
                    : 'Resume'
                  : finished
                    ? es
                      ? 'Otra partida'
                      : 'Play again'
                    : es
                      ? 'Jugar'
                      : 'Play'}
              </button>
              {view.status === 'paused' && (
                <button type="button" onClick={() => start(true)}>
                  {es ? 'Nueva partida' : 'New run'}
                </button>
              )}
              <small>
                {es ? 'Mejor puntuación' : 'Best score'}:{' '}
                {profile.arcadeScores[`monster-rift:${eclipse ? 'eclipse:' : ''}${selected.id}`] ?? 0}
              </small>
              <small className="rift-keys">
                {es
                  ? 'Flechas para moverte · Espacio para lanzar · E para usar tu poder'
                  : 'Arrows to move · Space to fire · E for power'}
              </small>
            </div>
          </div>
        )}
      </div>
      <footer className="monster-rift__controls">
        <div className="monster-rift__dpad" role="group" aria-label={es ? 'Mover' : 'Move'}>
          {[
            { id: 'up', x: 0, y: -1, t: '↑' },
            { id: 'left', x: -1, y: 0, t: '←' },
            { id: 'down', x: 0, y: 1, t: '↓' },
            { id: 'right', x: 1, y: 0, t: '→' },
          ].map((d) => (
            <button
              type="button"
              key={d.id}
              data-rift-direction={d.id}
              disabled={!playing}
              aria-label={
                es
                  ? (
                      { up: 'Arriba', left: 'Izquierda', down: 'Abajo', right: 'Derecha' } as Record<
                        string,
                        string
                      >
                    )[d.id]
                  : d.id
              }
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                touch.current.x = d.x;
                touch.current.y = d.y;
              }}
              onPointerUp={() => {
                touch.current.x = touch.current.y = 0;
              }}
              onPointerCancel={() => {
                touch.current.x = touch.current.y = 0;
              }}
              onLostPointerCapture={() => {
                touch.current.x = touch.current.y = 0;
              }}
              onClick={(e) => {
                if (e.detail === 0) {
                  const code =
                    d.id === 'up'
                      ? 'ArrowUp'
                      : d.id === 'down'
                        ? 'ArrowDown'
                        : d.id === 'left'
                          ? 'ArrowLeft'
                          : 'ArrowRight';
                  keys.current.add(code);
                  const timer = window.setTimeout(() => {
                    keys.current.delete(code);
                    pulseTimers.current = pulseTimers.current.filter((t) => t !== timer);
                  }, 150);
                  pulseTimers.current.push(timer);
                }
              }}
            >
              {d.t}
            </button>
          ))}
        </div>
        <div className="monster-rift__action-buttons">
          <button
            type="button"
            data-testid="rift-fire"
            className="monster-rift__fire"
            disabled={!playing}
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              touch.current.fire = true;
              queued.current.fire = true;
            }}
            onPointerUp={() => {
              touch.current.fire = false;
            }}
            onPointerCancel={() => {
              touch.current.fire = false;
              queued.current.fire = false;
            }}
            onLostPointerCapture={() => {
              touch.current.fire = false;
            }}
            onClick={(e) => {
              if (e.detail === 0) queued.current.fire = true;
            }}
          >
            {es ? 'Destello' : 'Spark'} ✦
          </button>
          <button
            type="button"
            data-testid="rift-power"
            disabled={!playing || view.cooldown > 0}
            onClick={() => {
              queued.current.power = true;
            }}
          >
            {view.cooldown > 0
              ? `${view.cooldown}s`
              : es
                ? { shield: 'Escudo', heal: 'Recargar', dash: 'Impulso', burst: 'Superpoder' }[
                    powerKind(selected.power)
                  ]
                : { shield: 'Shield', heal: 'Recharge', dash: 'Dash', burst: 'Superpower' }[
                    powerKind(selected.power)
                  ]}
          </button>
        </div>
      </footer>
    </section>
  );
}
