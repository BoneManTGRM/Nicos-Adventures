// Original 16-step plaza theme. The melody answers the rhythm guitar every second bar.
const progression = [
  // Bass, guitar voicing, then [sixteenth, MIDI note, length in steps].
  [38, [57,62,65], [[0,74,2],[3,69],[5,72],[6,74,3],[10,77,2],[13,76],[14,74]]],
  [34, [58,62,65], [[0,70,2],[3,74],[4,77,2],[8,81,3],[11,79],[12,77,2]]],
  [36, [55,60,64], [[0,67],[2,72,2],[5,76],[6,79,3],[10,76],[12,74],[14,72]]],
  [33, [55,61,64], [[0,73,2],[3,76],[5,81,3],[9,79],[11,76],[12,73,2],[15,69]]],
  [38, [57,62,65], [[0,74],[2,77],[3,81,2],[6,84,3],[10,81],[13,79],[14,77]]],
  [34, [58,62,65], [[0,77,2],[3,82],[4,81,3],[8,77],[10,74],[12,72],[14,74]]],
  [31, [55,58,62], [[0,67],[2,70],[3,74,2],[6,77,3],[10,76],[12,74,2],[15,70]]],
  [33, [55,61,64], [[0,69,2],[3,76,2],[6,74],[7,73,3],[11,76],[13,79],[14,81]]],
];
// The boss answers the plaza melody with a lower brass call and a 3+3+2 pulse.
const bossTheme = [
  [38, [57,62,65], [[0,62,2],[3,69,2],[6,74,3],[10,77],[11,76],[14,74]]],
  [39, [58,63,67], [[0,75,3],[5,70],[6,67,2],[11,70,2],[14,75]]],
  [34, [58,62,65], [[0,74,2],[3,70,2],[6,65,3],[10,70],[11,74],[14,77]]],
  [33, [57,61,64], [[0,76,4],[6,73,2],[9,69],[11,67],[13,64],[15,61]]],
  [38, [57,62,65], [[0,62,2],[3,69,2],[6,74,3],[10,77],[11,81,3]]],
  [41, [57,60,65], [[0,84,3],[5,81],[6,77,2],[11,76,2],[14,72]]],
  [31, [55,58,62], [[0,70,2],[3,74,2],[6,79,3],[10,77],[11,74],[14,70]]],
  [33, [55,61,64], [[0,69,4],[6,73,2],[9,76],[11,81,2],[14,73]]],
];
const hz = note => 440 * 2 ** ((note - 69) / 12);

// In roster order. Each four-note call returns over the trophy, up an octave.
const signatureCalls = [
  [62,69,78,74], [50,50,57,62], [66,69,73,78], [74,71,78,81],
  [57,62,69,66], [62,65,62,69], [69,76,83,78], [50,57,54,62]
];

// Reuse the same drum transients on every beat. No worklets or audio downloads.
function percussion(ctx) {
  const kit = {};
  let seed = 221, last = 0, low = 0;
  for (const [name, duration] of Object.entries({
    bass: .24, snare: .16, tick: .085, smack: .19, air: .21
  })) {
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i=0; i<data.length; i++) {
      const t = i / ctx.sampleRate, u = t / duration;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      const high = (noise - last) * .5;
      last = noise;
      low += (noise - low) * .19;
      let sample;
      switch (name) {
        case 'bass': sample = Math.sin(2*Math.PI*(52*t + 2.9*(1-Math.exp(-65*t)))) * Math.exp(-5*u); break;
        case 'snare': sample = (.67*noise + .33*Math.sin(1170*t)) * Math.exp(-6*u); break;
        case 'tick': sample = high * Math.exp(-6*u); break;
        case 'smack': sample = (.7*noise + .65*low) * Math.exp(-5.5*u) + .32*high*Math.exp(-50*u); break;
        case 'air': sample = (low*1.6 + .12*high) * Math.sin(Math.PI*u)**2; break;
      }
      data[i] = Math.min(1, t * 1100, (1-u)*16) * sample;
    }
    kit[name] = buf;
  }
  return kit;
}

export class Sound {
  constructor() {
    this.mode = 'off';
    this.muted = false;
    this.hitIndex = 0;
    this.lastCombo = -Infinity;
    this.onVisibility = () => {
      if (document.hidden) this._silence();
      else if (this.requested) this.unlock();
    };
    globalThis.document?.addEventListener('visibilitychange', this.onVisibility);
  }

  // Invoke in a touch, pointer or key handler so Safari can start its audio session.
  unlock() {
    this.requested = true;
    if (this.dead || this.muted || globalThis.document?.hidden) return;
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context) return;
    try {
      if (!this.ctx) {
        this.ctx = new Context();
        this.kit = percussion(this.ctx);
        this.lead = this.ctx.createPeriodicWave(new Float32Array(7),
          new Float32Array([0,1,.32,.09,-.15,-.13,-.04]));
      }
      const ctx = this.ctx;
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      if (!this.mix) {
        this.mix = ctx.createGain();
        this.mix.gain.value = .58;
        this.mix.connect(ctx.destination);
        this._start();
      }
    } catch {
      // Audio may be disabled in a webview. The game is still fully playable.
      this._silence();
    }
  }

  mute(value) {
    this.muted = !!value;
    if (this.muted) this._silence();
    else if (this.requested) this.unlock();
  }

  music(mode) {
    if (this.dead || this.mode === mode) return;
    this._stop();
    this.mode = mode;
    this.step = 0;
    this.lastCombo = -Infinity;
    this._start();
  }

  _start() {
    if (!this.mix || this.mode === 'off' || this.mode === 'combo' || this.backing) return;
    this.backing = this.ctx.createGain();
    this.backing.gain.value = this.mode === 'select' ? .57 : .68;
    this.backing.connect(this.mix);
    if (this.mode === 'finish') {
      this._fanfare(this.backing);
      return;
    }
    // Look ahead on the audio clock to survive brief hitches in the animation loop.
    this.next = this.ctx.currentTime + .015;
    const schedule = () => {
      const now = this.ctx.currentTime;
      if (this.next < now) this.next = now + .01;
      const unit = 15 / (this.mode === 'boss' ? 156 : this.mode === 'battle' ? 146 : 114);
      while (this.next < now + .15) {
        this._beat(this.step++, this.next, unit);
        this.next += unit;
      }
    };
    schedule();
    this.timer = setInterval(schedule, 48);
  }

  _fade(bus) {
    if (!bus) return;
    const now = this.ctx.currentTime;
    bus.gain.setValueAtTime(bus.gain.value, now);
    bus.gain.linearRampToValueAtTime(0, now + .022);
    // All sources are short one-shots. Retire the faded bus after the ramp.
    setTimeout(() => bus.disconnect(), 55);
  }

  _stop() {
    clearInterval(this.timer);
    this._fade(this.backing);
    this.backing = null;
  }

  _silence() {
    this._stop();
    this._fade(this.mix);
    this.mix = null;
  }

  dispose() {
    if (this.dead) return;
    this.dead = true;
    globalThis.document?.removeEventListener('visibilitychange', this.onVisibility);
    this._silence();
    this.ctx?.close().catch(() => {});
    this.ctx = this.kit = this.lead = null;
  }

  _tone(bus, t, freq, duration, volume, wave = 'triangle', endFreq = 0) {
    const osc = this.ctx.createOscillator(), env = this.ctx.createGain();
    if (wave === 'lead') osc.setPeriodicWave(this.lead);
    else osc.type = wave;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration * .8);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(volume, t + .004);
    env.gain.exponentialRampToValueAtTime(volume * .4, t + duration * .7);
    env.gain.exponentialRampToValueAtTime(.0001, t + duration);
    osc.connect(env);
    env.connect(bus);
    osc.start(t);
    osc.stop(t + duration);
  }

  _drum(bus, t, name, amp, rate = 1) {
    const src = this.ctx.createBufferSource(), level = this.ctx.createGain();
    src.buffer = this.kit[name];
    src.playbackRate.value = rate;
    level.gain.value = amp;
    src.connect(level);
    level.connect(bus);
    src.start(t);
  }

  _beat(n, t, unit) {
    const bus = this.backing, fight = this.mode === 'battle';
    const bar = Math.floor(n / 16) % 8, step = n % 16;
    if (this.mode === 'boss') {
      const [root, chord, notes] = bossTheme[bar];
      if ([0,6,8,14].includes(step)) this._drum(bus,t,'bass',.4,.93);
      if (step === 4 || step === 12) this._drum(bus,t,'snare',.32,.9);
      if (step % 4 === 2) this._drum(bus,t,'tick',.22);
      if ([0,3,6,8,11,14].includes(step)) {
        const bass = root + (step === 6 ? 12 : step === 11 ? 7 : 0);
        this._tone(bus,t,hz(bass),unit * 2,.32,'lead');
        if (step === 3 || step === 11) {
          chord.forEach(pitch => this._tone(bus,t,hz(pitch),unit * 1.65,.082));
        }
      }
      if (bar % 4 === 3 && step >= 13) this._tone(bus,t,240-(step-13)*40,.115,.23,'sine',95);
      for (const [at,pitch,length=1] of notes) {
        if (step !== at) continue;
        this._tone(bus,t,hz(pitch),unit*(length+.2),.17,'lead');
        if (length >= 3) this._tone(bus,t,hz(pitch-12),unit*length,.11);
      }
      return;
    }
    const [root, guitar, notes] = progression[bar];
    if ([0,6,8].includes(step) || (fight && step === 11)) this._drum(bus,t,'bass',.42);
    if (step === 4 || step === 12) this._drum(bus,t,'snare',fight ? .32 : .19);
    if (fight && bar % 4 === 3 && step >= 14) this._drum(bus,t,'snare',.17,1.15);
    if (step % 4 === 2 || (fight && step % 2 === 0)) this._drum(bus,t,'tick',step % 4 ? .19 : .1);
    if ([0,6,8,11,14].includes(step)) {
      const pitch = step === 6 ? root + 12 : step === 11 ? root + 7 :
        step === 14 ? progression[(bar + 1) % 8][0] : root;
      this._tone(bus,t,hz(pitch),unit * (step === 0 ? 4 : 1.9),.36);
    }
    if ([2,5,10,13].includes(step)) {
      guitar.forEach((pitch, i) => this._tone(bus,t+i*.009,hz(pitch),.135,.075));
    }
    for (const [at, pitch, length=1] of notes) {
      if (step !== at) continue;
      const f = hz(pitch - (fight ? 0 : 12));
      this._tone(bus,t,f,unit*(length + .27),.16,'lead');
      if (length > 1) this._tone(bus,t+3*unit,f,unit*1.8,.043,'lead');
    }
  }

  _fanfare(bus) {
    const now = this.ctx.currentTime + .01;
    [74,77,81,86,81,86].forEach((m,i) => {
      this._tone(bus,now+i*.11,hz(m),i === 5 ? .8 : .13,.22,'lead');
    });
    [50,57,66,69,74].forEach(m => this._tone(bus,now+.55,hz(m),.9,.12));
    this._drum(bus,now+.55,'bass',.52);
  }

  _signature(bus, id, reduced) {
    const now=this.ctx.currentTime+.008, call=signatureCalls[id];
    const note=(t,n,d,v=.16,w='lead',to=0)=>
      this._tone(bus,now+t,hz(n),d,v,w,to ? hz(to) : 0);
    const drum=(t,name,v,rate)=>this._drum(bus,now+t,name,v,rate);
    if (reduced) {
      call.forEach((n,i)=>note(.15*i,n,i===3 ? .68 : .24,.14,'triangle'));
      [50,57,66].forEach(n=>note(.46,n,.89,.085,'sine'));
      return;
    }
    call.forEach((n,i)=>note(.13*i,n,i===3 ? .34 : .16));
    drum(.44,'air',.36,.58);
    switch (id) {
      case 0: // Star Dragon • rising, curling flights with a trail of bells
        [62,69,74].forEach((n,i)=>{
          const t=.58+i*.58;
          note(t,n-12,.65,.15,'triangle',n+12);
          [0,7,12].forEach((step,j)=>note(t+.28+j*.1,n+step,.34,.13,'sine'));
        });
        break;
      case 1: // Thunder Titan • split lightning and rolling drum replies
        [.62,1.34,1.69,2.22].forEach((t,i)=>{
          drum(t,'bass',.55,.82);
          drum(t+.09,'snare',.23,.68);
          note(t,[74,81,78,86][i],.19,.14,'triangle',50);
          note(t+.1,50,.45,.23,'lead',38);
        });
        break;
      case 2: // Solar Phoenix • three wingbeats lifting a harmonized melody
        [62,66,69].forEach((n,i)=>{
          const t=.58+i*.6;
          drum(t,'air',.55,.45);
          note(t,n,.64,.13,'triangle');
          note(t+.1,n+7,.42,.17,'lead',n+12);
          note(t+.41,n+12,.48,.13,'sine');
        });
        break;
      case 3: // Comet Hearts • two crossing chimes above a double heartbeat
        [74,78,81,86,81,78,74].forEach((n,i)=>{
          note(.62+i*.26,n,.39,.17,'sine');
          note(.73+i*.26,160-n,.37,.12,'triangle');
        });
        for (const t of [.62,.78,1.4,1.56,2.18,2.34]) drum(t,'bass',.32,1.23);
        break;
      case 4: // Axolotl Cyclone • three quickening spirals and a bright splash
        [.6,1.28,1.84].forEach((t,i)=>{
          drum(t,'air',.31,.55+i*.15);
          [62,66,69,74,69].forEach((n,j)=>{
            const pitch=n+[0,5,7][i];
            note(t+j*(.128-i*.022),pitch-5,.20,.14,'sine',pitch);
          });
        });
        [74,81,86].forEach((n,i)=>note(2.31+i*.09,n,.45,.12,'triangle'));
        break;
      case 5: // Jade Roar • syncopated paws and a low two-voice growl
        [0,3,6,8,11,14].forEach((beat,i)=>{
          const t=.6+.115*beat;
          drum(t,'bass',.48,.92+i*.09);
          note(t,[50,57,62,57,65,69][i],.27,.21);
        });
        note(2.15,62,.55,.21,'lead',43);
        note(2.19,69,.55,.14,'triangle',50);
        break;
      case 6: // Galaxy Spin • an orbit tightens as the star forms
        for(let i=0;i<15;i++) {
          const t=.58+.19*i-.0045*i*i;
          note(t,[62,69,76,81,86][i%5],.27,.15,'sine');
          note(t+.078,[81,76,69][i%3],.21,.075,'triangle');
        }
        break;
      case 7: // Magma Crown • stepping stone bass and a rising brass chord
        [38,45,50,54,57,62].forEach((n,i)=>{
          const t=.58+i*.32;
          drum(t,'bass',.47,.75+i*.1);
          note(t,n,.45,.2);
          note(t+.08,n+12,.43,.125,'triangle');
        });
        [57,62,66,69].forEach(n=>note(2.34,n,.42,.12));
        break;
    }
    drum(2.8,'bass',.56,.82);
    drum(2.8,'air',.5,.55);
    [50,57,62,66].forEach(n=>note(2.81,n,.63,.12,'triangle'));
    call.forEach((n,i)=>note(3.15+i*.1,n+12,i===3 ? .94 : .18,.18));
    drum(3.45,'bass',.44,1);
    [50,57,66,69].forEach(n=>note(3.45,n,1.22,.11,'triangle'));
    [74,78,81,86].forEach((n,i)=>note(3.88+i*.115,n,.56,.115,'sine'));
  }

  // Use the backing bus so skipping, muting or hiding the page cancels
  // the whole cue, including notes scheduled ahead on the audio clock.
  comboFinish(style, reduced=false) {
    if (this.dead) return;
    this._stop();
    this.mode='combo';
    if (!this.mix) return;
    const bus=this.backing=this.ctx.createGain();
    bus.gain.value=.71;
    bus.connect(this.mix);
    if (signatureCalls[style-3]) return this._signature(bus,style-3,reduced);
    if (reduced) return this._fanfare(bus);
    const now=this.ctx.currentTime+.008;
    const note=(t,n,d,v=.18,w='lead')=>this._tone(bus,now+t,hz(n),d,v,w);
    const drum=(t,name,v,rate)=>this._drum(bus,now+t,name,v,rate);
    const scale=[62,66,69,74,78,81,86];
    scale.forEach((n,i)=>note(i*.082,n,.18,.15));
    drum(.5,'air',.48,.58);
    if (style===0) {
      [.62,.77,.92].forEach((t,i)=>{
        this._tone(bus,now+t,220,.5,.16,'triangle',1320+i*180);
        note(t+.36,81+5*i,.32,.15,'sine');
      });
    } else if (style===1) {
      scale.forEach((n,i)=>{
        drum(.58+i*.13,'air',.18,.46+i*.08);
        note(.62+i*.12,n,.48,.18,'sine');
      });
    } else {
      for(let i=0;i<7;i++) {
        drum(.58+i*.14,'bass',.37,.82+i*.11);
        note(.64+i*.14,scale[i]-24,.16,.16);
      }
    }
    drum(1.7,'bass',.66,.78);
    drum(1.7,'smack',.35,.78);
    drum(1.77,'air',.46,.52);
    [50,57,62,66].forEach(n=>note(1.71,n,.68,.12));
    [74,81,78,86].forEach((n,i)=>note(2.06+i*.13,n,i===3 ? .93 : .18,.23));
    [50,57,66,69,74].forEach(n=>note(2.45,n,1.14,.12,'triangle'));
    drum(2.45,'bass',.48,1);
    [81,86,90,93].forEach((n,i)=>note(2.79+i*.103,n,.48,.12,'sine'));
  }

  effect(name) {
    const bus = this.mix;
    if (!bus) return;
    const t = this.ctx.currentTime + .003;
    const play = (...args) => this._tone(bus,t,...args);
    switch (name) {
      case 'select': play(525,.084,.22,'lead',786); break;
      case 'confirm':
        [74,81,86].forEach((m,i) => this._tone(bus,t+.053*i,hz(m),.145,.24,'lead')); break;
      case 'star':
        [81,86,93].forEach((m,i) => this._tone(bus,t+.048*i,hz(m),.17,.19-i*.024,'sine'));
        break;
      case 'shield':
        this._drum(bus,t,'air',.31,1.12);
        play(247,.19,.17,'triangle',494);
        this._tone(bus,t+.07,740,.23,.16,'sine');
        this._tone(bus,t+.09,988,.19,.11,'sine');
        break;
      case 'crown':
        [69,74,78,81,86].forEach((m,i) => this._tone(bus,t+.075*i,hz(m),i === 4 ? .42 : .13,.18,'lead'));
        [62,66,69].forEach(m => this._tone(bus,t+.3,hz(m),.46,.103));
        this._drum(bus,t+.3,'bass',.34);
        break;
      case 'combo': {
        const gap = t - this.lastCombo;
        if (gap < .085) break;
        this.comboIndex = gap > .97 ? 0 : Math.min(4,this.comboIndex+1);
        this.lastCombo = t;
        const f = hz([74,77,81,84,86][this.comboIndex]);
        play(f,.12,.13,'triangle');
        this._tone(bus,t+.032,f*1.5,.105,.096,'sine');
        break;
      }
      case 'jump': play(170,.17,.19,'triangle',490); break;
      case 'swoosh': this._drum(bus,t,'air',.48,1.38); break;
      case 'guard':
        this._drum(bus,t,'smack',.42,1.6);
        play(440,.1,.2,'lead',320);
        play(1100,.14,.14,'sine',840); break;
      case 'kick': case 'punch': case 'impact': case 'hit': {
        const variation = [1,.963,1.048,.986][this.hitIndex++ % 4];
        this._drum(bus,t,'smack',.62,(name === 'kick' ? .78 : 1.1)*variation);
        play((name === 'kick' ? 146 : 210)*variation,.16,.44,'sine',42); break;
      }
      case 'special':
        this._drum(bus,t,'air',.7,.6);
        play(120,.34,.23,'lead',1260);
        this._tone(bus,t+.09,200,.37,.2,'triangle',1920);
        this._drum(bus,t+.17,'bass',.55); break;
      case 'ready': play(587,.19,.24,'lead'); break;
      case 'bell':
        [880,1320,1994].forEach((f,i) => this._tone(bus,t+i*.006,f,.68-i*.14,.27-i*.065,'sine'));
        break;
      case 'win': this._fanfare(bus); break;
    }
  }
}
