import { useEffect, useRef, useState } from "react";
import type { LocalProfile } from "../types";
import type { Announce, UpdateProfile } from "./common";
import { dinosaurSpeciesArtStyle } from "./dinosaurArt";
import { hatchlings, hatchMission, hatchEgg, makeTrail, moveFor, chooseMove, tickRace, startRace,
  type Hatchling, type DashMode, type DashMove, type DashTrail } from "./dinosaurDash";
import "./dinosaur-valley-dash.css";

function Baby({ dino }: { dino: Hatchling }) {
  const i = hatchlings.indexOf(dino);
  return <i className="dd-baby" aria-hidden="true" style={{ backgroundPosition: (i % 3) * 50 + "% " + Math.floor(i / 3) * 100 + "%" }} />;
}

function useChimes() {
  const sound = useRef<AudioContext | null>(null);
  useEffect(() => () => { void sound.current?.close().catch(() => {}); }, []);
  return (...notes: number[]) => {
    try {
      const audio = sound.current ??= new AudioContext();
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      notes.forEach((hz, i) => {
        const note = audio.createOscillator(), gain = audio.createGain();
        const start = audio.currentTime + i * .085;
        note.frequency.value = hz;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(.065, start + .014);
        gain.gain.exponentialRampToValueAtTime(.0001, start + .33);
        note.connect(gain).connect(audio.destination);
        note.start(start);
        note.stop(start + .34);
      });
    } catch { /* Audio is optional. */ }
  };
}

export default function DinoDash({ profile, update, announce, expedition }: {
  profile: LocalProfile; update: UpdateProfile; announce: Announce; expedition: (id: string) => void;
}) {
  const es = profile.language === "es-MX";
  const t = (en: string, mx: string) => es ? mx : en;
  const [runner, setRunner] = useState<Hatchling>(hatchlings[1]);
  const [trail, setTrail] = useState<DashTrail | null>(null);
  const [race, setRace] = useState(() => startRace("run"));
  const [paused, setPaused] = useState(false);
  const [mistakes, setMistakes] = useState<Hatchling[]>([]);
  const [prize, setPrize] = useState<"star" | "replay" | null>(null);
  const [sound, setSound] = useState(true);
  const chime = useChimes();
  const box = useRef<HTMLElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const hatched = (dino: Hatchling) => profile.completedMissions.includes(hatchMission(dino));
  const count = hatchlings.filter(hatched).length;
  const active = !!trail && race.phase !== "nest";
  const obstacle = trail?.path[race.index];
  const jumping = obstacle === "log";
  const clearing = race.phase === "clear";
  const assisted = race.phase === "hint";
  const moving = active && !paused && (clearing || (!assisted && trail?.mode === "run"));
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const refresh = () => setReduced(media.matches);
    refresh();
    media.addEventListener("change", refresh);
    return () => media.removeEventListener("change", refresh);
  }, []);
  useEffect(() => {
    if (race.phase === "nest") focusGame();
  }, [race.phase]);

  useEffect(() => {
    if (!active) return;
    const pause = () => setPaused(true);
    const visibility = () => { if (document.hidden) pause(); };
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) pause(); });
    if (box.current) observer.observe(box.current);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", pause);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", pause);
      observer.disconnect();
    };
  }, [active]);

  useEffect(() => {
    if (!moving || !trail) return;
    let last = performance.now(), frame = 0;
    const advance = (time: number) => {
      const elapsed = Math.min(80, time - last);
      if (elapsed >= 16) {
        last = time;
        setRace(previous => tickRace(previous, trail, elapsed, reduced));
      }
      frame = requestAnimationFrame(advance);
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [moving, trail, reduced]);

  function focusGame() {
    box.current?.focus({ preventScroll: true });
    const bounds = box.current?.getBoundingClientRect();
    if (bounds && (bounds.top < 65 || bounds.bottom > window.innerHeight - 80)) {
      box.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  function start(mode: DashMode) {
    if (sound) chime(392, 523, 659);
    setTrail(makeTrail(profile, mode));
    setRace(startRace(mode));
    setPaused(false);
    setPrize(null);
    setMistakes([]);
    window.requestAnimationFrame(focusGame);
  }
  function reset() {
    setTrail(null);
    setPrize(null);
    setPaused(false);
    setRace(startRace("run"));
    window.requestAnimationFrame(() => startButton.current?.focus());
  }
  function move(action: DashMove) {
    if (!trail || !active || paused || clearing) return;
    if (sound && obstacle && action === moveFor(obstacle)) chime(...(jumping ? [523, 784] : [587, 392]), 1046);
    setRace(previous => chooseMove(previous, trail, action));
  }
  function match(dino: Hatchling) {
    if (!trail || prize || race.phase !== "nest") return;
    if (dino !== trail.target) {
      setMistakes(previous => [...previous, dino]);
      return;
    }
    const result = hatchEgg(profile, trail.target, dino);
    if (result.awarded) update(result.profile);
    setPrize(result.awarded ? "star" : "replay");
    setRunner(dino);
    if (sound) chime(392, 523, 659, 784, 1046, 1318);
    announce(es ? "¡Nació " + dino.name + "!" : dino.name + " hatched!");
    window.requestAnimationFrame(focusGame);
  }

  const phase = !trail ? "ready" : prize ? "hatched" : race.phase;
  const progress = clearing && !reduced ? Math.min(1, race.time / 820) : 0;
  // Travel to the dino's center at the apex of the arc, then leave the screen.
  const pos = reduced ? 72 : progress < .5 ? race.x + (24 - race.x) * progress * 2 : 24 - (progress - .5) * 92;
  const arc = reduced ? 0 : 4 * progress * (1 - progress);
  const distance = reduced || !active ? 0 : (race.index * 109 + 87 - pos);
  const sliding = obstacle === "vine" && progress > .08 && progress < .9;
  const num = race.index + (clearing ? 1 : 0);
  const hint = jumping ? t("Jump over the log!", "¡Salta el tronco!") : t("Duck under the vines!", "¡Agáchate bajo las lianas!");
  const notice = paused ? t("Trail paused", "Carrera en pausa")
    : clearing ? (race.streak >= 3 ? t("Star streak! ×", "¡En racha! ×") + race.streak : t("Got it!", "¡Muy bien!"))
    : assisted || race.index < 2 ? hint : jumping ? t("Log ahead!", "¡Un tronco!") : t("Vines ahead!", "¡Lianas!");
  const name = t("Dino Dash", "Dinocarrera");

  return <section className="dd" ref={box} tabIndex={-1} aria-label={name} data-dash={phase}
    data-paused={paused} onKeyDown={e => {
      if (!active || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === "Escape" || e.key.toLowerCase() === "p") {
        if (!e.repeat) setPaused(p => !p);
        e.preventDefault();
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        if (!e.repeat) move(e.key === "ArrowUp" ? "jump" : "duck");
      }
    }}>
    <div className="dd-stage">
      <div className="dd-art" aria-hidden="true">
        <i className="dd-slide-loader"/>
        <div className="dd-valley" style={{ transform: "translateX(-" + distance * .014 + "%)" }}/>
        <div className="dd-road" style={{ transform: "translateX(-" + (distance % 200) / 3 + "%)" }}><i/><i/><i/></div>
        {(phase === "ready" || phase === "nest") && <div className="dd-nest">
          <i className="dd-goodie dd-egg"/><i className="dd-goodie dd-twigs"/>
        </div>}
        {phase !== "nest" && <div className="dd-runner" data-running={moving && !clearing} data-streak={active && race.streak >= 3} key={runner.id}>
          <div className="dd-shadow"/>
          <div className="dd-body" data-slide-pose={sliding} style={{ transform: jumping
            ? "translateY(-" + (arc * 96) + "%) rotate(" + Math.sin(progress * 2 * Math.PI) * -12 + "deg)"
            : "none" }}>
            <Baby dino={runner} />
          </div>
        </div>}
        {active && <div className="dd-block" key={race.index}
            data-dash-obstacle={obstacle} style={{transform: "translateX(" + (pos / .28 - 50) + "%)"}}>
          <i className={"dd-goodie dd-" + obstacle}/>
          {progress < .42 && <i className="dd-goodie dd-star"/>}
        </div>}
        {(prize || (clearing && progress > .42)) && <div className="dd-fireworks">
          {Array.from({length: 9}, (_, i) => <b key={i} style={{transform: "rotate(" + (i * 40) + "deg)"}}><i className="dd-goodie dd-star"/></b>)}
        </div>}
        {prize && <i className="dd-goodie dd-medal"/>}
      </div>
      <div className="dd-hud">
        {active && trail ? <strong>★ {num}/{trail.path.length}</strong>
          : <strong>{t("Hatched", "Crías")} {count}/6</strong>}
        <button type="button" data-dash-sound aria-pressed={sound} aria-label={t("Sound", "Sonido")}
          onClick={() => { if (!sound) chime(659); setSound(!sound); }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 8h4l5-4v16l-5-4H3Z" fill="currentColor"/>
            <path d={sound ? "M16 8q4 4 0 8M19 5q7 7 0 14" : "m16 9 6 6m-6 0 6-6"}/>
          </svg>
        </button>
        {active && <button type="button" data-dash-pause aria-label={paused ? t("Resume", "Continuar") : t("Pause", "Pausa")}
          onClick={() => setPaused(!paused)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d={paused ? "M5 3 21 12 5 21Z" : "M5 4h5v16H5ZM14 4h5v16h-5Z"}/></svg>
        </button>}
      </div>
    </div>
    <div className="dd-card">
      {!trail ? <>
        <h2>{name}</h2>
        <p>{t("Jump over logs. Duck under vines. Hatch six eggs!", "Salta troncos. Esquiva lianas. ¡Ayuda a nacer a seis crías!")}</p>
        <div className="dd-actions">
          <button type="button" ref={startButton} data-dash-start="run" onClick={() => start("run")}>
            {count === 6 ? t("Turbo run", "Modo turbo") : t("Run!", "¡Correr!")} →</button>
          <button type="button" data-dash-start="step" onClick={() => start("step")}>{t("Step by step", "Paso a paso")}</button>
        </div>
        <strong>{t("Pick your runner", "Elige a tu corredor")} · {runner.name}</strong>
        <div className="dd-pick">
          {hatchlings.map(dino => <button type="button" key={dino.id} data-dash-runner={dino.id} aria-pressed={runner === dino}
            aria-label={dino.name + (hatched(dino) ? t(", hatched", ", ya nació") : "")}
            onClick={() => setRunner(dino)}>
            <Baby dino={dino}/>{hatched(dino) && <b>★</b>}
          </button>)}
        </div>
      </> : active ? <>
        <h2 role="status">{notice}</h2>
        <progress max={trail.path.length} value={num} aria-label={t("Trail progress", "Avance por el camino")}/>
        {paused ? <div className="dd-actions">
          <button type="button" onClick={() => { setPaused(false); focusGame(); }}>{t("Resume", "Continuar")} →</button>
          <button type="button" onClick={reset}>{t("Start over", "Reiniciar")}</button>
        </div> : <div className="dd-actions dd-moves">
          <button type="button" aria-disabled={clearing} data-dash-move="jump" data-help={assisted && jumping}
            onClick={() => move("jump")}>↑ {t("Jump", "Saltar")}</button>
          <button type="button" aria-disabled={clearing} data-dash-move="duck" data-help={assisted && !jumping}
            onClick={() => move("duck")}>↓ {t("Duck", "Agacharse")}</button>
        </div>}
        <small>{t("Best streak", "Mejor racha")} ×{race.best} · {t("Tap or use ↑ ↓", "Toca o usa ↑ ↓")}</small>
      </> : !prize ? <>
        <h2>{t("Whose egg is it?", "¿De quién es el huevo?")}</h2>
        <p role="status">{mistakes.length > 0 && t("Try again. ", "Inténtalo de nuevo. ")}{trail.target.clue[+es]}</p>
        <div className="dd-family">
          {trail.options.map(dino => <button type="button" key={dino.id} disabled={mistakes.includes(dino)}
            data-dash-match={dino.id} onClick={() => match(dino)}>
            <i style={dinosaurSpeciesArtStyle(dino.id)} aria-hidden="true"/>{dino.name}
          </button>)}
        </div>
      </> : <>
        <h2 data-dash-hatched={runner.id}>{es ? "¡Nació " + runner.name + "!" : runner.name + " hatched!"}</h2>
        <p>{prize === "star" && <b>+1 ★ · </b>}{count === 6 ? t("All six hatched! Try a double trail at turbo speed.", "¡Ya nacieron los seis! Prueba una ruta doble en modo turbo.") :
          t("Your new baby can lead the next race!", "¡Tu nueva cría puede guiar la siguiente carrera!")}</p>
        <div className="dd-actions">
          <button type="button" onClick={() => start(count === 6 ? "run" : trail.mode)} data-dash-next>
            {count === 6 ? t("Turbo run", "Modo turbo") : t("Next egg", "Otro huevo")} →</button>
          <button type="button" onClick={reset} data-dash-home>{t("My team", "Mi equipo")}</button>
        </div>
        {profile.dinosaurs.some(item => item.id === runner.id) &&
          <button type="button" className="dd-dig" onClick={() => expedition(runner.id)}>
            {t("Explore", "Explora")} · {runner.name} →</button>}
      </>}
    </div>
  </section>;
}
