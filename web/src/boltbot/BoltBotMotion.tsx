import { useEffect, useRef, useState } from "react";
import atlas from "../assets/boltbot/boltbot-premium-poses-atlas.webp";
import { premiumBoltBotPose, premiumBoltBotSpriteStyle, PREMIUM_BOLTBOT_POSES } from "./canonicalBoltBotArt";
import { makeMotionRenderer } from "./motionRenderer";

export function BoltBotMotion({ action, sequence, name }: { action: string; sequence: number; name: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const command = useRef({ action, sequence });
  const [ready, setReady] = useState(false);
  useEffect(() => { command.current = { action, sequence }; }, [action, sequence]);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;
    let frame = 0;
    let mounted = true;
    const picture = new Image();
    function stop() {
      cancelAnimationFrame(frame);
      dispose?.();
      dispose = undefined;
      if (mounted) setReady(false);
    }
    function start() {
      stop();
      if (!mounted || preference.matches || !surface || !picture.naturalWidth) return;
      const renderer = makeMotionRenderer(surface, picture);
      if (!renderer) return;
      dispose = renderer.dispose;
      let current = command.current;
      let previous = current;
      let started = performance.now(), previousStart = started;
      const draw = (now: number) => {
        if (current !== command.current) {
          previous = current;
          previousStart = started;
          current = command.current;
          started = now;
        }
        const elapsed = (now - started) / 1000;
        const mix = Math.min(1, elapsed / 0.12);
        const renderPose = (pose: string, time: number, opacity: number) => {
          const cell = PREMIUM_BOLTBOT_POSES.indexOf(premiumBoltBotPose(pose));
          renderer.draw(cell, time, opacity);
        };
        renderer.clear();
        if (mix < 1) renderPose(previous.action, (now - previousStart) / 1000, 1 - mix);
        renderPose(current.action, elapsed, mix);
        frame = requestAnimationFrame(draw);
      };
      draw(started);
      setReady(true);
    }
    const lost = (event: Event) => { event.preventDefault(); stop(); };
    surface.addEventListener("webglcontextlost", lost);
    surface.addEventListener("webglcontextrestored", start);
    preference.addEventListener("change", start);
    picture.onload = start;
    picture.src = atlas;
    return () => {
      mounted = false;
      picture.onload = null;
      stop();
      preference.removeEventListener("change", start);
      surface.removeEventListener("webglcontextlost", lost);
      surface.removeEventListener("webglcontextrestored", start);
    };
  }, []);

  return <span className="mecha premium-boltbot-sprite boltbot-motion" data-boltbot-renderer="premium-2d"
    data-boltbot-pose={premiumBoltBotPose(action)} role="img" aria-label={name}
    style={ready ? undefined : premiumBoltBotSpriteStyle(action)}>
    <canvas aria-hidden="true" ref={canvas} width={384} height={512} style={{ visibility: ready ? "visible" : "hidden" }} />
  </span>;
}
