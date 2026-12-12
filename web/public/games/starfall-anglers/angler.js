"use strict";
const Angler = (() => {
  // All rewards are derived from the existing log, including pre-upgrade saves.
  const caps = [
    { id: "nico", level: 1, name: ["Cherry", "Cereza"] },
    { id: "tide", level: 2, name: ["Lagoon", "Laguna"] },
    { id: "solar", level: 5, name: ["Sunbeam", "Sol"] },
    { id: "starlight", level: 10, name: ["Starlight", "Estrella"] },
  ];
  function progress(save) {
    let xp = 0,
      legends = 0,
      best = null;
    for (const f of Waters.fish) {
      const r = save.records[f.id];
      if (r) {
        xp += r.n * 10;
        if (!best || r.best > best.kg) best = { f, kg: r.best };
        if (f.tier === 3) {
          legends++;
          xp += 25;
        }
      }
      if (r || save.photos[f.id]) xp += 15;
      if (save.photos[f.id]) xp += 5;
    }
    const level = Math.floor(xp / 50) + 1;
    return {
      xp,
      level,
      legends,
      best,
      cap: caps.find((c) => c.id === save.cap && c.level <= level) || caps[0],
    };
  }
  // The angler's grip is the pivot for the cast. Return the actual tip for the line.
  function pier(ctx, view, sprite, cap, state) {
    const { w, h } = view,
      { phase, clock, time, held, fight, power } = state;
    const scale = Math.min(h / 184, w / 309),
      x = Math.round(w - (w > 380 ? 105 : 94) * scale),
      y = Math.round(h - 82 * scale);
    const dip = Math.sin(time * 2.6) * 0.6;
    const place = (name, dx, dy) => {
      const img = sprite(name);
      if (img.naturalWidth)
        ctx.drawImage(
          img,
          Math.round(x + dx * scale),
          Math.round(y + dy * scale),
          Math.round(img.naturalWidth * scale),
          Math.round(img.naturalHeight * scale),
        );
    };
    place("pier", -23, 20);
    place(cap, 0, dip);
    const px = x + 14 * scale,
      py = y + (39 + dip) * scale;
    const pose = FishingRod.pose(state),
      swing =
        pose.angle + (phase === "flight" ? 0.29 * Math.exp(-clock * 7) : 0);
    const bend = (pose.tip.y - 8) * 0.6;
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);
    ctx.rotate(swing);
    function stroke(a, b, color, width) {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.stroke();
    }
    ctx.lineCap = "round";
    const path = (u) => [-3 - 80 * u, -3 - 99 * u + 44 * u * u + bend * u * u];
    for (let i = 0; i < 16; i++) {
      const a = path(i / 16),
        b = path((i + 1) / 16);
      stroke(a, b, "#1c1732", 3.6 - i * 0.12);
      stroke(a, b, i % 4 === 1 ? "#be4342" : "#ffb44d", 1.9 - i * 0.09);
      if (i % 3 === 0) stroke([a[0] - 1, a[1] + 2], a, "#13233c", 1.6);
    }
    stroke([-4, 0], [-9, 1], "#171e38", 4);
    stroke([-7, 1], [-8, 1], "#edd484", 2);
    stroke([3, 3], [9, 10], "#241634", 4);
    stroke([3, 3], [9, 10], "#b95b38", 2);
    ctx.restore();
    const [tx, ty] = path(1);
    return {
      x: px + scale * (tx * Math.cos(swing) - ty * Math.sin(swing)),
      y: py + scale * (ty * Math.cos(swing) + tx * Math.sin(swing)),
    };
  }
  function atmosphere(ctx, w, h, t, day) {
    // Shallow moving glints and distant birds, in the same pixel grid as the rod.
    for (let i = 0; i < 54; i++) {
      const k = (i * 0.618 + t * 0.009) % 1,
        y = Math.round(h * (0.56 + ((i * 0.239) % 1) * 0.42)),
        x = Math.floor(k * w),
        glow = Math.sin(i * 4 + t * 2.5);
      if (glow < 0.18) continue;
      ctx.fillStyle = glow > 0.91 ? "#fff8becc" : "#efffff66";
      ctx.fillRect(x - 2, y, Math.ceil(glow * 5), 1);
      if (glow > 0.94 && i % 2) ctx.fillRect(x, y - 2, 1, 5);
    }
    if (!day) return;
    for (let i = 0; i < 4; i++) {
      const u = (0.48 + t * 0.012 + i * 0.029) % 1,
        x = Math.round(u * w),
        y = Math.round(h * (0.17 + 0.025 * Math.sin(i * 2 + t * 0.37))) - i * 2;
      const wing = Math.round(Math.sin(t * 3.6 + i) * 1.6);
      ctx.fillStyle = "#27325b";
      ctx.fillRect(x - 1, y, 3, 1);
      for (const d of [-1, 1]) {
        ctx.fillRect(x + 2 * d, y - 1, 1, 1);
        ctx.fillRect(x + 3 * d, y - 1 + Math.sign(wing), 1, 1);
        ctx.fillRect(x + 4 * d, y - 1 + wing, 1, 1);
      }
    }
  }
  return { caps, progress, pier, atmosphere };
})();
