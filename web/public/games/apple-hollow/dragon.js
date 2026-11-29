/* Apple Hollow's little orchard dragon. Local coordinates face right. */
(() => {
  'use strict';

  const paths = new Map();
  function shape(ctx, data, fill, stroke, width = 1.25) {
    let path = paths.get(data);
    if (!path) {
      path = new Path2D(data);
      paths.set(data, path);
    }
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(path);
    }
  }

  function oval(ctx, x, y, rx, ry, fill, turn = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function wash(ctx, x, y, x2, y2, stops) {
    const gradient = ctx.createLinearGradient(x, y, x2, y2);
    for (const [position, color] of stops) gradient.addColorStop(position, color);
    return gradient;
  }

  const ink = '#233523';
  const cream = '#fff0b9';
  const skin = [[0, '#d6f355'], [.37, '#92c82e'], [.77, '#54952c'], [1, '#2d6c39']];
  const tooth = [[0, '#fffbe4'], [.55, '#ffe29b'], [1, '#d49848']];
  const wool = [[0, '#f9e9b5'], [.48, '#e7cd91'], [1, '#b18a58']];
  const forest = '#305d39';

  function wing(ctx, x, y, sign, scale, phase, far) {
    // The outer fingers fold and unfold together; the hinge stays at the shoulder.
    const stretch = .86 + .14 * Math.cos(phase);
    const lift = .72 + .38 * Math.sin(phase);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sign * scale * stretch, scale * lift);
    ctx.rotate(-.08 - .11 * Math.sin(phase));
    const membrane = wash(ctx, -8, -31, -35, 19, far
      ? [[0,'#81af39'], [.6,'#859545'], [1,'#45683d']]
      : [[0,'#b8df38'], [.45,'#9ac43a'], [.8,'#dfcf51'], [1,'#ece077']]);
    shape(ctx, 'M0 3Q-7-15-23-24Q-28-28-32-34Q-30-28-27-26Q-44-23-55-5Q-61 5-64 16Q-53 9-48 20Q-42 6-32 19Q-28 8-17 17Q-13 9-5 12Z', membrane, ink, 2.5);
    shape(ctx, 'M-62 12Q-51-11-30-23Q-25-26-21-23Q-8-14 0 2', null, far ? '#537d35' : '#548c28', 4);
    shape(ctx, 'M-61 9Q-51-11-31-23Q-25-26-22-24', null, far ? '#a4bc54' : '#def47a', 1.45);
    shape(ctx, 'M-26-24Q-41-9-48 18M-26-24Q-31-8-32 16M-26-24Q-20-8-17 14', null, far ? '#718738' : '#819d2e', 1.3);
    shape(ctx, 'M-29-24Q-35-29-33-35Q-28-31-24-29Q-22-27-24-25Z', wash(ctx,-31,-34,-25,-23,tooth), '#5f562d', 1);
    ctx.restore();
  }

  function horn(ctx, x, y, sx, sy) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(sx,sy);
    shape(ctx,'M0 0Q-4-9-19-17Q-5-18 4-10Q8-5 7-1Q5 4 0 0Z',wash(ctx,-12,-17,4,1,tooth),'#5a562e',1.5);
    shape(ctx,'M-9-15Q-7-13-7-11M-2-12Q-1-10-2-7M3-8Q4-6 2-3',null,'#c8a05e',.75);
    shape(ctx,'M-14-16Q-9-16-5-14',null,'#fff9ca',.9);
    ctx.restore();
  }

  function eye(ctx, x, y, scale, tilt, blink) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(tilt);
    ctx.scale(scale,scale * (1 - blink * .93));
    oval(ctx,0,0,8.3,8.8,'#243a24');
    oval(ctx,0,.15,7,7.45,'#fff5bf');
    oval(ctx,1,-.2,5.9,6.85,wash(ctx,0,-8,0,6,[[0,'#164e38'],[.55,'#528c20'],[1,'#a7eb3a']]));
    oval(ctx,1.85,-.45,2.75,5.5,'#101e24');
    oval(ctx,.25,-3.1,1.85,1.9,'#ffffed');
    oval(ctx,3.45,3.05,.7,.8,'#e7fa85');
    ctx.restore();
  }

  function leg(ctx,x,y,rotation,far) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(rotation);
    const pants = wash(ctx,0,0,0,14,far ? [[0,'#485333'],[1,'#303d2c']] : [[0,'#78834a'],[.65,'#546236'],[1,'#37472e']]);
    shape(ctx,'M-7-2Q0-5 7-1L8 8 6 13Q0 16-7 12L-9 5Z', pants, ink, 1.5);
    if (!far) {
      shape(ctx,'M-7 1L1 1 0 8Q-3 10-6 7Z', '#637546','#364b34',.85);
      shape(ctx,'M-7 2L0 2-3 4Z','#83924c');
      shape(ctx,'M-8 10Q-1 13 7 9L6 12Q0 16-7 12Z','#385139');
    }
    shape(ctx,'M-5 13Q-1 11 4 12L7 16Q11 15 13 20Q8 22 3 21L-7 22Q-10 19-5 13Z', wash(ctx,-4,13,3,22,skin), ink, 1.1);
    shape(ctx,'M-7 18Q-10 19-10 23Q-5 22-4 19ZM0 18Q-3 20-2 24Q2 23 3 20ZM8 17Q6 20 7 23Q11 22 12 20Z', cream,'#69663c',.65);
    ctx.restore();
  }

  function sword(ctx, active) {
    ctx.save();
    if (active > 0) {
      const flash = Math.sin(Math.PI * active);
      ctx.save();
      ctx.globalAlpha *= .57 * flash;
      shape(ctx,'M12-20Q32-3 22 16Q27 2 10-15Z','#c9fbce');
      ctx.restore();
    }
    shape(ctx,'M-1-4L4-23 8-29 10-22 3-3Z',wash(ctx,-1,-16,8,-14,[[0,'#879fa4'],[.45,'#fcf8da'],[.62,'#b9cfd1'],[1,'#7893a0']]),'#404334',1.15);
    shape(ctx,'M1-5L8-25',null,'#fffde2',1);
    shape(ctx,'M-5-6L-2-5 1-6 4-5 7-6 8-3 4-2 3 0-2-1-5-3Z','#e8b950','#674b24',1.05);
    oval(ctx,1,-4,1.7,1.9,'#5ac561');
    shape(ctx,'M-1-1L2 0 0 7-3 6Z','#846038','#4c3e27',.65);
    oval(ctx,-1.8,6.8,2.3,1.7,'#e9b957');
    ctx.restore();
  }

  function face(ctx,t,bank) {
    const nod = Math.sin(t * 5.8) * .42;
    ctx.save();
    ctx.translate(1,-1 + nod);
    ctx.rotate(-bank * .035);
    horn(ctx,27,-19,-.85,.92);
    // Pale crests make a distinct silhouette against both sky and leaves.
    shape(ctx,'M-6-18Q-13-23-17-21L-12-16-19-16-12-11-20-10-12-6-17-2-7 0Z','#f2d97c',ink,1.25);
    shape(ctx,'M-7-23L-10-31-2-27 1-35 6-29 11-37 15-31 20-35 21-27Z','#edce75',ink,1.2);
    shape(ctx,'M-9-24Q-1-32 11-30Q23-31 30-24Q37-19 36-10Q37-2 29 5Q24 12 13 13Q-1 14-8 5Q-15-2-14-12Q-14-20-9-24Z',wash(ctx,10,-31,10,13,skin),ink,1.85);
    horn(ctx,-4,-22,1.05,1.03);
    shape(ctx,'M-10-12L-6-16-4-15-7-11ZM-11-6L-7-10-5-8-8-4ZM-8 0L-4-4-2-2-4 1Z','#3b712f');
    shape(ctx,'M-9-21Q-4-26 2-23M7-30Q12-34 18-30M23-23Q29-26 32-21',null,'#bedd4c',1.85);
    const blinkCycle = (t + .9) % 4.65;
    const blink = blinkCycle < .13 ? Math.sin(blinkCycle / .13 * Math.PI) : 0;
    eye(ctx,28,-13,.69,.13,blink);
    eye(ctx,12,-24,.72,-.04,blink * .9);
    eye(ctx,4.5,-10,1,-.14,blink);
    shape(ctx,'M-4-15Q1-22 9-17M6-28Q11-33 17-28M23-17Q28-23 32-17',null,'#456b26',1.65);
    shape(ctx,'M-4 0Q-2-6 6-5Q10-4 15-8Q18-11 24-9Q29-12 34-9Q40-7 37-2Q35 1 31 2Q30 11 21 13Q8 15 1 9Q-3 6-4 0Z',wash(ctx,17,-9,17,14,[[0,'#ffea77'],[.52,'#ebd467'],[1,'#c69c4a']]),'#697037',1.15);
    shape(ctx,'M3 3Q11 7 21 4Q29 3 34 0Q32 9 25 11Q17 14 11 11Q5 8 3 3Z','#603127','#503421',.7);
    shape(ctx,'M14 10Q22 6 27 9Q21 14 14 10Z','#d8785f');
    shape(ctx,'M8 5L12 6 11 9ZM26 4L30 2 28 7Z','#fff5ca');
    oval(ctx,20,-6,2.45,1.3,'#637532',-.32);
    oval(ctx,32,-6.1,1.75,1.05,'#637532',.12);
    oval(ctx,15.5,-2.5,.7,.6,'#bca14c');
    oval(ctx,13.2,-1,.65,.55,'#bca14c');
    shape(ctx,'M4 4Q0 4-2 2',null,'#ad954a',.65);
    ctx.restore();
  }

  const rig = typeof Image === 'function' ? new Image() : null;
  if (rig) rig.src = 'assets/dragon-rig.webp';

  function paintedWing(ctx, rootX, rootY, near, phase, landed) {
    const beat = Math.sin(phase);
    const open = 1 - landed * .48;
    const span = (near ? 70 : 63) * open;
    const height = span * 265 / 333;
    ctx.save();
    ctx.translate(rootX, rootY);
    ctx.scale(near ? 1 : -1, 1);
    ctx.rotate(.12 + .29 * beat * open + .12 * landed);
    // Foreshorten the raised membrane and give the downstroke a broader silhouette.
    ctx.transform(.90 + .10 * Math.cos(phase), 0,
      .055 * Math.cos(phase), .79 + .24 * beat, 0, 0);
    if (!near) ctx.globalAlpha *= .9;
    ctx.drawImage(rig,470,2,333,265,-span * .966,-height * .705,span,height);
    ctx.restore();
  }

  function paintedBody(ctx, t, bank, landed) {
    // Meet precisely at the hips and ankles while the feet trail behind in flight.
    // Transforming continuously around those seams keeps the original knit and scales intact.
    const sway = Math.sin(t * 7.55 - .38) * .077 * (1 - landed) - bank * .045;
    const width = 464 / 5.2;
    const top = -51, left = -51;
    ctx.drawImage(rig,2,2,464,339,left,top,width,339/5.2);
    ctx.save();
    ctx.translate(left,top+338.5/5.2);
    ctx.transform(1,0,sway,1 + Math.sin(t * 7.55) * .016,0,0);
    ctx.drawImage(rig,2,340.5,464,82,0,0,width,82/5.2);
    for (let foot=0;foot<2;foot++) {
      ctx.save();
      ctx.translate(0,81.5/5.2);
      ctx.transform(1,0,.10 * (1-landed) * Math.sin(t*7.55 + (foot ? .85 : -.58)),1,0,0);
      const cutAt = 269;
      const start = foot ? cutAt : 0;
      const length = foot ? 464-cutAt : cutAt;
      ctx.drawImage(rig,2+start,422,length,100,start/5.2,0,length/5.2,100/5.2);
      ctx.restore();
    }
    ctx.restore();
  }

  function moonlight(ctx,t,power,front) {
    ctx.save();
    ctx.globalAlpha *= power;
    ctx.globalCompositeOperation='lighter';
    if (!front) {
      const halo=ctx.createRadialGradient(-1,2,9,-1,2,65);
      halo.addColorStop(0,'rgba(134,247,211,.46)');
      halo.addColorStop(.6,'rgba(84,220,196,.21)');
      halo.addColorStop(1,'rgba(65,180,166,0)');
      ctx.fillStyle=halo;ctx.fillRect(-69,-65,138,134);
      for(let i=0;i<3;i++) {
        const angle=t*2.9+i*2.095;
        const xx=-8+Math.cos(angle)*46, yy=6+Math.sin(angle)*34;
        oval(ctx,xx,yy,1.6,3.4,'#c8ffe0',angle);
      }
    } else {
      // The light originates in his third eye; petal-like rays leave its iris visible.
      const x=13,y=-37,r=5.6+1.1*Math.sin(t*9);
      const glow=ctx.createRadialGradient(x,y,1.2,x,y,r*2);
      glow.addColorStop(0,'rgba(230,255,161,.56)');
      glow.addColorStop(.44,'rgba(179,255,132,.32)');
      glow.addColorStop(1,'rgba(157,255,171,0)');
      ctx.fillStyle=glow;ctx.fillRect(x-r*2,y-r*2,r*4,r*4);
      ctx.strokeStyle='rgba(226,255,159,.85)';ctx.lineWidth=.83;
      ctx.beginPath();
      for(let i=0;i<4;i++) {
        const angle=t*.72+i*Math.PI*.5;
        ctx.moveTo(x+Math.cos(angle)*r*.82,y+Math.sin(angle)*r*.82);
        ctx.lineTo(x+Math.cos(angle)*r*1.75,y+Math.sin(angle)*r*1.75);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function paintedDragon(ctx,x,y,size,t,bank,swing,facing,options) {
    const land = Math.max(0,Math.min(1,Number(options.land)||0));
    const glow = Math.max(0,Math.min(1,Number(options.burst)||0));
    const phase = t * 7.55;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(x,y);
    ctx.scale((facing < 0 ? -1 : 1)*size/100,size/100);
    ctx.rotate(bank*.19 + Math.sin(phase-.5)*.021*(1-land));
    ctx.translate(0,-Math.sin(phase-.3)*1.35*(1-land));
    if(glow) moonlight(ctx,t,glow,false);
    paintedWing(ctx,11,-3,false,phase+.26,land);
    paintedWing(ctx,-6,-5,true,phase,land);
    paintedBody(ctx,t,bank,land);
    ctx.save();
    ctx.translate(21.4,2);
    const anticipation = -.79*Math.sin(swing*Math.PI*2);
    const cleave = 1.38*Math.sin(swing*Math.PI);
    ctx.rotate(-.15 + Math.sin(phase-.3)*.052 + anticipation + cleave);
    // Rotate the whole arm about the shoulder so the grip and blade stay together.
    ctx.drawImage(rig,470,272,305,246,-2.8,-21.7,35.8,28.9);
    ctx.restore();
    if(glow) moonlight(ctx,t,glow,true);
    ctx.restore();
  }

  window.drawHollowDragon = function drawHollowDragon(ctx,x,y,size,t,bank = 0,swing = 0,facing = 1, options = {}) {
    if (!Number.isFinite(size) || size <= 0) return;
    const phase = t * 8.1;
    const stroke = Math.max(0,Math.min(1,swing));
    const tilt = Math.max(-1,Math.min(1,bank));
    if (rig && rig.complete && rig.naturalWidth) {
      paintedDragon(ctx,x,y,size,t,tilt,stroke,facing,options || {});
      return;
    }
    const beat = Math.sin(phase);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale((facing < 0 ? -1 : 1) * size / 86,size / 86);
    ctx.rotate(tilt * .18 + beat * .023);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    wing(ctx,4,3,-1,.82,phase + .12,true);
    ctx.save();
    ctx.translate(-8,17);
    ctx.rotate(beat * .08 - tilt * .1);
    shape(ctx,'M4 2Q-14 20-33 12Q-46 7-48-4Q-38 7-26 6Q-12 5-5-3Z',wash(ctx,0,-3,0,16,skin),ink,1.6);
    shape(ctx,'M-45 0Q-29 20-7 8Q-26 24-42 7Z','#e3c86a');
    shape(ctx,'M-11 4L-11-1-15 4-18 1-20 6-25 3-27 7-33 4-32 8Z','#eacf72','#7d8041',.75);
    ctx.restore();
    wing(ctx,-7,3,1,.92,phase,false);

    leg(ctx,2.5,18,-.17 + beat*.115,true);
    leg(ctx,-8,18,.26 - beat*.12,false);
    shape(ctx,'M-8-1Q0-4 9 0Q17 4 15 14L12 21Q1 27-13 21Q-16 17-14 8Z',wash(ctx,-10,3,10,22,wool),ink,1.6);
    shape(ctx,'M-14 7L-8 10-4 7 2 12 8 8 15 10 15 14 9 12 2 17-4 12-8 15-15 11Z',forest);
    shape(ctx,'M-14 18Q0 23 14 17L12 21Q0 27-13 21Z',forest,'#35492b',.55);
    shape(ctx,'M-10 19L-10 22M-6 21L-6 23M-2 22L-2 24M2 22L2 24M6 21L6 23',null,'#67825c',.6);
    shape(ctx,'M-9-1Q0-7 10-2L12 3Q3 7-9 3Z',forest,ink,1);
    // Rear hand streams out to balance the front arm.
    ctx.save();
    ctx.translate(-10,5);
    ctx.rotate(-.12 + beat*.07);
    shape(ctx,'M3 0Q-1-4-5-1L-10 5-6 11Q0 12 5 5Z',wash(ctx,0,-1,-4,10,wool),ink,1.2);
    shape(ctx,'M-10 4L-5 9-7 12-13 7Z',forest,ink,.75);
    shape(ctx,'M-10 7Q-14 4-17 6L-19 8-17 10-21 11-20 13-16 13Q-14 17-10 13L-7 10Z',wash(ctx,-15,5,-12,14,skin),ink,1);
    shape(ctx,'M-18 7L-21 8-18 9ZM-19 11L-22 12-19 13Z',cream);
    ctx.restore();
    face(ctx,t,tilt);
    // Rest with the blade upright; animate the hand and blade about the same shoulder.
    ctx.save();
    ctx.translate(10,9);
    ctx.rotate(.1 + beat*.045 + (stroke ? -.65*Math.sin(stroke*Math.PI*2) + 1.34*Math.sin(stroke*Math.PI) : 0));
    shape(ctx,'M-1 0Q1-4 6-2L11 2 8 8Q1 9-1 4Z',wash(ctx,0,-2,7,8,wool),ink,1.1);
    shape(ctx,'M9 0L13 2 10 9 6 7Z',forest,ink,.85);
    ctx.translate(15,3);
    ctx.rotate(.52);
    sword(ctx,stroke);
    shape(ctx,'M-6 1Q-6-3-3-4Q-1-5 0-3Q3-6 4-3Q6-2 4 1Q4 5 0 5Q-4 5-6 1Z',wash(ctx,-4,-4,1,5,skin),ink,1);
    shape(ctx,'M-2-3Q-2-5 0-5L0-2ZM1-3Q2-5 4-5L4-2Z',cream);
    ctx.restore();
    ctx.restore();
  };
})();
