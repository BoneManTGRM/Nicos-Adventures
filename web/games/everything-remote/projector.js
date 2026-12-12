// Sheets are twelve frames in reading order. The minimum width is the
// fraction of the shot to keep at 1× on narrow phones.
const films = {
  pass:  { sheets:9, x:.51,  y:.25, width:.68 },
  toss:  { sheets:8, x:.435, y:.25, width:.78 },
  dance: { sheets:8,               width:.59 },
  flip:  { sheets:8, x:.54,  y:.29, width:.62 }
};

// Face locations every six frames. A cubic camera move follows her
// through the turn, including when rewinding or stepping by hand.
const danceX = [.48,.55,.55,.45,.24,.12,.16,.24,.43,.71,.76,.78,.55,.32,.23,.22,.36];
const danceY = [.21,.18,.20,.32,.34,.29,.29,.33,.36,.34,.32,.52,.47,.42,.34,.35,.41];
function follow(keys, frame) {
  const i = Math.floor(frame/6), t = frame/6-i;
  const b = keys[i], c = keys[i+1], a = keys[i-1] ?? b, d = keys[i+2] ?? c;
  return b + .5*t*(c-a + t*(2*a-5*b+4*c-d + t*(3*(b-c)+d-a)));
}
function offset(size, span, focus) {
  if (span <= size) return (size-span)/2;
  return Math.max(size-span, Math.min(0, size/2-focus*span));
}

export function projector(canvas) {
  const ctx = canvas.getContext('2d',{alpha:false});
  const ambient = document.createElement('canvas');
  ambient.width = 9;
  ambient.height = 7;
  const wash = ambient.getContext('2d', {alpha:false});
  const compressed = new Map(), pages = new Map();
  let clip, controller, current = -1, occupied = 0;

  function release(page) {
    if (!page.image) return;
    page.image.close();
    occupied--;
  }

  // Count in-flight decodes too. A fast scrub can retire several requests
  // before the browser has finished allocating their backing bitmaps.
  function pump() {
    for (const [index,page] of pages) {
      if (occupied === 3) return;
      if (!page.data) continue;
      occupied++;
      decode(index,page);
    }
  }

  async function decode(index,page) {
    const data = page.data;
    page.data = null;
    try {
      const image = await createImageBitmap(data);
      if (pages.get(index) === page) {
        page.image = image;
        return;
      }
      image.close();
    } catch (error) {
      page.error = error;
    }
    occupied--;
    pump();
  }

  function clear() {
    controller?.abort();
    for (const page of pages.values()) release(page);
    pages.clear();
    compressed.clear();
    clip = null;
    current = -1;
  }

  // Keep compressed bytes for one short clip. Reversing direction or
  // looping never requires another network trip to a previously seen sheet.
  async function load(index, page) {
    try {
      if (!compressed.has(index)) {
        const url = '/games/everything-remote/'+clip+index+'.webp';
        const request = fetch(url, {signal:controller.signal, priority:index===current?'high':'low'});
        compressed.set(index, request.then(response => {
          if (!response.ok) throw new Error('Film unavailable ('+response.status+')');
          return response.blob();
        }));
      }
      page.data = await compressed.get(index);
      if (pages.get(index) === page) pump();
    } catch (error) {
      page.error = error;
    }
  }

  function cue(index, count) {
    current = index;
    const visible = [index, (index+1)%count, (index+count-1)%count];
    for (const [i,page] of pages) {
      if (visible.includes(i)) continue;
      release(page);
      pages.delete(i);
    }
    for (const i of visible) {
      if (pages.has(i)) continue;
      const page = {};
      pages.set(i,page);
      load(i,page);
    }
    pump();
  }

  function draw(name, frame, zoom = 1) {
    const film = films[name];
    if (!film) throw new Error('Unknown film');
    if (name !== clip) {
      clear();
      clip = name;
      controller = new AbortController();
    }
    frame = Math.max(0,Math.min(film.sheets*12-1,Math.floor(frame)));
    const index = Math.floor(frame/12);
    if (index !== current) cue(index,film.sheets);
    const { image, error } = pages.get(index);
    if (error) throw error;
    const W = canvas.width, H = canvas.height;
    if (!image || !W || !H) return false;
    const w = image.width/3, h = image.height/4;
    // Half-pixel insets prevent sampling neighboring shots at high zoom.
    const sx = (frame%3)*w+.5, sy = Math.floor(frame%12/3)*h+.5;
    const scale = Math.min(H/h, W/(film.width*w)) * zoom;
    const dw = w*scale, dh = h*scale;
    let fx = film.x ?? follow(danceX,frame);
    if (name === 'toss') fx = Math.max(fx,.765-W/(2*dw));
    const x = offset(W,dw,fx), y = offset(H,dh,film.y ?? follow(danceY,frame));

    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.imageSmoothingEnabled = true;
    if (dw < W || dh < H) {
      // A tiny color wash gives a soft border without a full-screen
      // blur pass. It works on mobile Safari without canvas filters.
      wash.drawImage(image,sx,sy,w-1,h-1,0,0,ambient.width,ambient.height);
      ctx.drawImage(ambient,0,0,W,H);
      ctx.fillStyle = '#070b16a8';
      ctx.fillRect(0,0,W,H);
    }
    ctx.drawImage(image,sx,sy,w-1,h-1,x,y,dw,dh);
    ctx.restore();
    return true;
  }

  return { draw, clear };
}
