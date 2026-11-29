import { useEffect, useRef, useState } from "react";
import atlas from "../assets/boltbot/boltbot-premium-poses-atlas.webp";
import { premiumBoltBotPose, premiumBoltBotSpriteStyle } from "./canonicalBoltBotArt";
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

    let frame = 0;
    let mounted = true;
    const picture = new Image();
    function stop() {
      cancelAnimationFrame(frame);

      if (mounted) setReady(false);
    }
    function start() {
      stop();
      if (!mounted || document.hidden || preference.matches || !surface || !picture.naturalWidth) return;
      const renderer = makeMotionRenderer(surface, picture);
      if (!renderer) return;
      let current = command.current;
      let started = performance.now();
      const draw = (now: number) => {
        if (current !== command.current) {
          renderer.begin();
          current = command.current;
          started = now;
        }
        renderer.draw(current.action, (now - started) / 1000);
        frame = requestAnimationFrame(draw);
      };
      draw(started);
      setReady(true);
    }
    document.addEventListener("visibilitychange", start);
    preference.addEventListener("change", start);
    picture.onload = start;
    picture.src = atlas;
    return () => {
      mounted = false;
      picture.onload = null;
      stop();
      preference.removeEventListener("change", start);
      document.removeEventListener("visibilitychange", start);
    };
  }, []);

  return <span className="mecha premium-boltbot-sprite boltbot-motion" data-boltbot-renderer="premium-2d"
    data-boltbot-pose={premiumBoltBotPose(action)} role="img" aria-label={name}
    style={ready ? undefined : premiumBoltBotSpriteStyle(action)}>
    <canvas aria-hidden="true" ref={canvas} width={384} height={512} style={{ visibility: ready ? "visible" : "hidden" }} />
  </span>;
}
