import { postcard } from './postcard.mjs';
import { animateCompanion } from './companion.mjs';
import { colors, meters, hatch, advance, stage } from './pet.mjs';
import { mountHarbor } from './harbor.mjs';
import { journey, discoveries, wishes } from './expeditions.mjs';
import {
  foods,
  objects,
  milestones,
  roles,
  traits,
  level,
  trait,
  life,
  today,
  favorite,
  record,
  tend,
  decorate,
  dayOf,
} from './life.mjs';
import { openLagoon } from './save.mjs';

const $ = (id) => document.getElementById(id);
const words = {
  en: {
    title: 'Luma Lagoon',
    tagline: 'Raise a little adventurer.',
    world: 'Nico’s World',
    locale: 'Español',
    soundOn: 'Sound on',
    soundOff: 'Sound off',
    egg: 'Mystery egg',
    baby: 'Hatchling',
    swimmer: 'Swimmer',
    guardian: 'Lagoon guardian',
    choose: 'Hatch a friend',
    pick: 'Pick an egg and name your axolotl.',
    name: 'Pet name',
    hatch: 'Hatch egg',
    eggs: 'Egg color',
    coral: 'Coral',
    mint: 'Mint',
    violet: 'Violet',
    inside: 'Who’s inside?',
    newPet: 'Hello, little one!',
    care: 'Care for',
    needs: 'Pet needs',
    growth: 'Growing together',
    star: 'star',
    stars: 'stars',
    to: 'Next stage',
    grown: 'Your lagoon guardian is fully grown.',
    feed: 'Feed',
    play: 'Play',
    wash: 'Wash',
    nap: 'Nap',
    wake: 'Wake',
    cancel: 'Finish later',
    belly: 'Food',
    joy: 'Joy',
    energy: 'Energy',
    clean: 'Clean',
    calm: 'Just floating with you.',
    hungry: 'A little snack sounds good.',
    dusty: 'Ready for a splash!',
    bored: 'Can we catch fireflies?',
    tired: 'Time for a little nap.',
    sleeping: 'Dreaming among the lilies…',
    fed: 'Crunch! A tasty moon berry.',
    full: 'All full. Let’s play!',
    washed: 'Splash! Squeaky clean.',
    shiny: 'Already sparkling clean.',
    napping: 'Cozy under the moon.',
    woke: 'Good morning, little swimmer!',
    rested: 'Full of energy already!',
    asleep: 'Let’s wake up first.',
    played: 'Five fireflies! +3 bond stars.',
    cancelled: 'The fireflies will be back.',
    level: 'Grew into a',
    fireflies: 'Fireflies',
    catch: 'Tap the glowing firefly!',
    bug: 'Catch the firefly',
    storage: 'Saving is unavailable. You can still play during this visit.',
    habitat: 'Moonlit axolotl lagoon',
    eggAlt: 'A speckled axolotl egg',
    petAlt: 'An illustrated axolotl',
    retry: 'Try again',
    wave: 'A happy little wave!',
    call: 'Swimming over to you!',
    wishDone: 'Wish granted! +2 pearls.',
    travel: 'Home from an adventure!',
    dream: 'A little bubble dream.',
  },
  'es-MX': {
    title: 'Laguna Luma',
    tagline: 'Cría a tu pequeño aventurero.',
    world: 'El Mundo de Nico',
    locale: 'English',
    soundOn: 'Sonido sí',
    soundOff: 'Sin sonido',
    egg: 'Huevo misterioso',
    baby: 'Cría',
    swimmer: 'Nadador',
    guardian: 'Guardián de la laguna',
    choose: 'Conoce a tu ajolote',
    pick: 'Elige un huevo y ponle nombre a tu ajolote.',
    name: 'Nombre',
    hatch: 'Abrir huevo',
    eggs: 'Color del huevo',
    coral: 'Coral',
    mint: 'Menta',
    violet: 'Violeta',
    inside: '¿Quién estará adentro?',
    newPet: '¡Hola, pequeñín!',
    care: 'Cuida a',
    needs: 'Necesidades',
    growth: 'Crecemos juntos',
    star: 'estrella',
    stars: 'estrellas',
    to: 'Siguiente etapa',
    grown: 'Tu guardián de la laguna ya creció por completo.',
    feed: 'Comida',
    play: 'Jugar',
    wash: 'Baño',
    nap: 'Siesta',
    wake: 'Despertar',
    cancel: 'Terminar después',
    belly: 'Comida',
    joy: 'Alegría',
    energy: 'Energía',
    clean: 'Aseo',
    calm: 'Qué bonito flotar contigo.',
    hungry: 'Se me antoja una frutita.',
    dusty: '¡Hora de un chapuzón!',
    bored: '¿Atrapamos luciérnagas?',
    tired: 'Ya me dio sueñito.',
    sleeping: 'Soñando entre los lirios…',
    fed: '¡Ñam! Una rica baya lunar.',
    full: 'Ya comí. ¿Jugamos?',
    washed: '¡Splash! Qué refrescante.',
    shiny: '¡Ya estoy reluciente!',
    napping: 'A dormir bajo la luna.',
    woke: '¡Buenos días, pequeñín!',
    rested: '¡Tengo mucha energía!',
    asleep: 'Primero hay que despertar.',
    played: '¡Cinco luciérnagas! +3 estrellas.',
    cancelled: 'Las luciérnagas volverán.',
    level: 'Ahora soy',
    fireflies: 'Luciérnagas',
    catch: '¡Toca la luciérnaga que brilla!',
    bug: 'Atrapar la luciérnaga',
    storage: 'No se pudo guardar. Puedes jugar durante esta visita.',
    habitat: 'Laguna de ajolotes a la luz de la luna',
    eggAlt: 'Huevo moteado de ajolote',
    petAlt: 'Un ajolote ilustrado',
    retry: 'Intenta de nuevo',
    wave: '¡Un saludito feliz!',
    call: '¡Voy nadando hacia ti!',
    wishDone: '¡Deseo cumplido! +2 perlas.',
    travel: '¡De vuelta de una aventura!',
    dream: 'Un sueñito entre burbujas.',
  },
};
let saves,
  pet = null,
  unavailable = false;
try {
  saves = openLagoon(localStorage);
  pet = saves.read();
} catch {
  saves = null;
  unavailable = true;
}
const queryLang = window.NicoLocale?.preferred || new URLSearchParams(location.search).get('lang');
let lang = (queryLang || saves?.language || navigator.language || 'en').startsWith('es') ? 'es-MX' : 'en';
let eggColor = 'coral',
  sound = false,
  audio,
  game = null,
  busy = false;
let message = '',
  messageUntil = 0;
let displaySleeping = false;
let harbor, companion;
let look = { wear: 0, mastered: false, tired: false };
const stageKeys = ['egg', 'baby', 'swimmer', 'guardian'];
const actions = ['feed', 'play', 'wash', 'nap'];
const stats = ['belly', 'joy', 'clean', 'energy'];
let tray = '',
  slot = 0,
  lastDecor = '',
  feedback = null;
const tr = (en, es) => (lang === 'en' ? en : es);
const local = (item) => item[Number(lang !== 'en')];
const tile = (node, i) => {
  node.classList.add('tile');
  node.style.backgroundPosition = ((i % 4) * 100) / 3 + '% ' + (Math.floor(i / 4) * 100) / 3 + '%';
};
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};
function btn(cls, label, click) {
  const b = el('button', cls, label);
  b.type = 'button';
  b.onclick = click;
  return b;
}
const icon = (i) => {
  const n = el('i');
  tile(n, i);
  n.setAttribute('aria-hidden', 'true');
  return n;
};
const tones = { coral: '#ffa899', mint: '#94ebc0', violet: '#d7a9fb' };
const t = (key) => words[lang][key] || key;
function tone(frequency, length = 0.12) {
  if (!sound) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const oscillator = audio.createOscillator(),
      gain = audio.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    gain.connect(audio.destination);
    gain.gain.setValueAtTime(0.09, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + length);
    oscillator.start();
    oscillator.stop(audio.currentTime + length);
  } catch {
    /* Sound is optional. */
  }
}
function say(key, seconds = 4) {
  feedback = null;
  message = key;
  messageUntil = Date.now() + seconds * 1000;
}
function mood(p) {
  if (!p) return 'inside';
  if (p.sleeping) return 'sleeping';
  const low = meters.reduce((a, b) => (p[a] < p[b] ? a : b));
  return p[low] > 46 ? 'calm' : { belly: 'hungry', joy: 'bored', energy: 'tired', clean: 'dusty' }[low];
}
function setText(id, value) {
  if ($(id).textContent !== value) $(id).textContent = value;
}
function render() {
  const now = Date.now(),
    p = pet && advance(pet, now),
    s = p ? stage(p.bond) : 0;
  displaySleeping = Boolean(p?.sleeping);
  if (!p) setText('tagline', t('tagline'));
  const translated = {
    title: 'title',
    chooseTitle: 'choose',
    chooseHint: 'pick',
    nameLabel: 'name',
    hatch: 'hatch',
    bondTitle: 'growth',
    quitPlay: 'cancel',
  };
  document.body.classList.toggle('adopted', !!p);
  $('careDock').hidden = $('decorate').hidden = !p;
  $('wallet').disabled = $('profileButton').disabled = $('camera').disabled = $('decorate').disabled = !!game;
  $('camera').hidden = !p;
  $('camera').setAttribute('aria-label', tr('Make a postcard', 'Crear una postal'));
  if (game?.kind === 'dream' && !displaySleeping) stopGame();
  $('decorate').setAttribute('aria-label', tr('Decorate', 'Decorar'));
  for (const id of ['closeTray', 'closeDetails']) $(id).setAttribute('aria-label', tr('Close', 'Cerrar'));
  $('actions').setAttribute('aria-label', tr('Care for ', 'Cuida a ') + (p?.name || 'Luma'));
  $('actions').setAttribute('role', 'group');
  $('home').hidden = !p || harbor?.view() !== 'lagoon';
  $('layout').hidden = !!p && harbor?.view() !== 'lagoon';
  $('avatar').style.backgroundImage = 'url(' + (p?.color || eggColor) + '.webp)';
  document.querySelector('.crest i').style.backgroundImage = $('avatar').style.backgroundImage;
  for (const [id, key] of Object.entries(translated)) setText(id, t(key));
  document.documentElement.lang = lang;
  document.title = t('title') + ' · ' + t('world');
  $('petTouch').setAttribute('aria-label',tr('Pet ','Acaricia a ')+(p?.name||'Luma'));
  $('bug').setAttribute('aria-label',t('bug'));
  $('harborNav').setAttribute('aria-label', t('title'));
  setText('world', '‹  ' + t('world'));
  setText('lang', t('locale'));
  $('lang').lang = lang === 'en' ? 'es-MX' : 'en';
  $('audio').querySelector('span').textContent = t(sound ? 'soundOn' : 'soundOff');
  $('audio').setAttribute('aria-pressed', String(sound));
  $('habitat').setAttribute('aria-label', t('habitat'));
  $('creature').setAttribute('aria-label', p ? t('petAlt') + ' · ' + p.name : t('eggAlt'));
  $('eggs').setAttribute('aria-label', t('eggs'));
  for (const button of $('eggs').children) {
    button.lastChild.textContent = t(button.dataset.color);
    button.setAttribute('aria-pressed', String(eggColor === button.dataset.color));
  }
  $('saveWarning').hidden = !unavailable;
  setText('saveWarning', t('storage'));
  $('nursery').hidden = !!p;
  $('petTouch').hidden = !p || (!!game && game.kind !== 'wash');
  $('petTouch').disabled = displaySleeping;
  if (p)
    $('petTouch').setAttribute(
      'aria-label',
      (game?.kind === 'wash' ? tr('Scrub ', 'Frota a ') : tr('Pet ', 'Acaricia a ')) + p.name,
    );
  $('habitat').classList.toggle('washing', game?.kind === 'wash');
  $('habitat').classList.toggle('ascended', !!p && level(p) >= 3);
  $('habitat').classList.toggle('aurora', !!p && level(p) >= 5);
  for (const key of stageKeys) $('habitat').classList.toggle(key, key === stageKeys[s]);
  $('habitat').classList.toggle('asleep', displaySleeping);
  setText('phase', p ? p.name + ' · ' + local(roles[level(p)]) : t('egg'));
  const m = mood(p);
  const needs = { hungry: 0, bored: 1, dusty: 2, tired: 3 };
  const thought = $('thought');
  thought.hidden = !!game || !!tray || !(m in needs) || now < messageUntil;
  if (!thought.hidden) {
    thought.setAttribute('aria-label', t(actions[needs[m]]));
    thought.dataset.need = actions[needs[m]];
    if (thought.firstChild?.dataset.index !== String(needs[m])) {
      const mark = icon(needs[m]);
      mark.dataset.index = needs[m];
      thought.replaceChildren(mark);
    }
  }
  const calm =
    p && m === 'calm'
      ? [
          ['A cuddle, please?', '¿Me das un abrazo?'],
          ['Let’s make bubbles!', '¡Hagamos burbujas!'],
          ['Where shall we explore?', '¿Adónde vamos hoy?'],
        ][trait(p)]
      : null;
  const bubble = game
    ? local(game.hint)
    : now < messageUntil
      ? feedback
        ? local(feedback)
        : t(message)
      : calm
        ? local(calm)
        : t(m);
  setText('say', bubble);
  $('quitPlay').hidden = !game;
  $('bug').hidden = game?.kind !== 'fireflies';
  $('gameScore').hidden = !game;
  if (game) {
    setText('gameScore', local(game.title) + ' ' + game.score + '/' + game.goal);
    if (game.kind === 'fireflies') {
      $('bug').setAttribute('aria-label', t('bug') + ' ' + (game.score + 1));
      const [x, y] = game.points[game.score];
      $('bug').style.left = x + '%';
      $('bug').style.top = y + '%';
    }
  }
  if (p) renderHome(p, now);
  harbor?.refresh();
  companion?.wake();
}
function renderHome(p, now) {
  const trail = journey(p),
    v = life(p),
    rank = level(p);
  $('habitat').dataset.level = rank;
  const hour = new Date(now).getHours();
  $('habitat').dataset.light =
    hour < 6 || hour >= 21 ? 'night' : hour < 11 ? 'morning' : hour < 17 ? 'day' : 'sunset';
  const personality = local(traits[trait(p)]);
  setText('tagline', tr('Tap the water to call ', 'Toca el agua para llamar a ') + p.name + '.');
  look = { wear: trail.wear, mastered: discoveries(trail) === 12, tired: mood(p) === 'tired' };
  const wish = wishes[trail.wishes % wishes.length];
  setText('wishTitle', tr(p.name + '’s wish', 'El deseo de ' + p.name));
  setText('wishText', wish[lang === 'en' ? 1 : 2]);
  $('wish').disabled = !!game;
  for (const [i, b] of [...$('actions').children].entries()) {
    const key = b.dataset.action,
      n = Math.round(p[stats[i]]);
    b.querySelector('b').textContent = t(key === 'nap' && p.sleeping ? 'wake' : key);
    b.disabled = busy || !!game || (p.sleeping && key !== 'nap');
    b.setAttribute('aria-pressed', String(tray === key));
    b.querySelector('small').textContent = n + '%';
    b.querySelector('.track i').style.width = n + '%';
    b.classList.toggle('low', n < 40);
    b.setAttribute('aria-label', b.querySelector('b').textContent + ' · ' + t(stats[i]) + ' ' + n + '%');
  }
  const target = milestones[rank + 1];
  setText('bondCount', '✦ ' + p.bond + ' ' + t(p.bond === 1 ? 'star' : 'stars'));
  $('bondFill').style.width =
    (target ? ((p.bond - milestones[rank]) / (target - milestones[rank])) * 100 : 100) + '%';
  setText(
    'bondHint',
    target
      ? local(roles[rank]) + ' → ' + local(roles[rank + 1]) + ' · ' + p.bond + '/' + target
      : local(roles[rank]) + ' · ' + tr('All stages unlocked!', '¡Todas las etapas!'),
  );
  setText(
    'profileText',
    p.name + ' · ' + personality + ' · ' + tr('Day ', 'Día ') + Math.max(1, dayOf(now) - dayOf(p.born) + 1),
  );
  const { mask } = today(p, now);
  setText('dailyTitle', tr('Today together', 'Hoy juntos'));
  setText('dailyReward', mask === 7 ? tr('✓ Complete', '✓ Listo') : '+5 ◈  +2 ✦');
  for (const [i, b] of [...$('routine').children].entries()) {
    const done = !!(mask & (1 << i));
    b.classList.toggle('checked', done);
    b.textContent = (done ? '✓ ' : '') + [tr('Pet', 'Mimos'), tr('Care', 'Cuidar'), tr('Play', 'Jugar')][i];
    b.disabled = !!game || done;
  }
  const code = v.slots.join();
  if (lastDecor !== code) {
    lastDecor = code;
    $('decor').replaceChildren();
    v.slots.forEach((id, i) => {
      if (id) {
        const obj = icon(id + 7);
        obj.dataset.slot = i;
        $('decor').append(obj);
      }
    });
  }
  if ((tray === 'dream' && !p.sleeping) || (p.sleeping && tray && tray !== 'dream')) openTray('');
}
function tell(pair, seconds = 4) {
  feedback = pair;
  messageUntil = Date.now() + seconds * 1000;
  setText('say', local(pair));
}
async function update(change, wishAction, extra = 0) {
  if (busy) return false;
  busy = true;
  const run = () => {
    let current = pet;
    if (saves && !unavailable) {
      try {
        current = saves.read();
      } catch {
        unavailable = true;
      }
    }
    const result = change(current);
    if (!result) {
      pet = current;
      return false;
    }
    const success =
      wishAction && current && !['asleep', 'woke', 'rested', 'full', 'shiny'].includes(result.note);
    const bonus = success && record(result.pet, wishAction, Date.now(), extra);
    if (bonus) result.pet = bonus.pet;
    if (saves) {
      try {
        saves.write(result.pet);
        unavailable = false;
      } catch {
        unavailable = true;
      }
    }
    const grew = current && level(result.pet) > level(current);
    pet = result.pet;
    say(result.note);
    if (result.note === 'fed') tell(['Yum! ' + foods[extra][0] + '!', '¡Qué rico! ' + foods[extra][1] + '!']);
    if (result.note === 'favorite') tell(['My favorite! ♥ +2 ✦', '¡Mi favorito! ♥ +2 ✦']);
    if (result.note === 'dreamed')
      tell(['Sweet dreams! Energy full.', '¡Qué lindo sueño! Energía al máximo.']);
    if (result.note === 'popped')
      tell([
        'Bubble score ' + extra + ' · +' + (extra >= 80 ? 3 : 2) + ' ◈',
        'Burbujas ' + extra + ' · +' + (extra >= 80 ? 3 : 2) + ' ◈',
      ]);
    if (bonus?.wish && result.note !== 'favorite') say('wishDone');
    if (current && bonus) {
      const gain = journey(pet).pearls - journey(current).pearls;
      const stars = pet.bond - current.bond;
      if (gain || stars) {
        const prize = el(
          'span',
          'prize',
          [gain ? '+' + gain + ' ◈' : '', stars ? '+' + stars + ' ✦' : ''].filter(Boolean).join('  '),
        );
        $('habitat').querySelector('.prize')?.remove();
        $('habitat').append(prize);
        setTimeout(() => prize.remove(), 1950);
      }
    }
    if (bonus?.daily) tell(['A lovely day! +5 ◈ +2 ✦', '¡Qué lindo día! +5 ◈ +2 ✦'], 5);
    if (grew) {
      tell(['Grew into a ' + roles[level(pet)][0] + '!', '¡Ahora soy ' + roles[level(pet)][1] + '!'], 6);
      companion.act('play');
      [523, 659, 784, 1047].forEach((n, i) => setTimeout(() => tone(n), i * 110));
    }
    return true;
  };
  try {
    return navigator.locks && saves ? await navigator.locks.request(saves.lock, run) : run();
  } finally {
    busy = false;
    render();
  }
}
function showScene() {
  const r = $('habitat').getBoundingClientRect();
  if (r.top < 0 || r.bottom > innerHeight - (getComputedStyle($('harborNav')).position === 'fixed' ? 90 : 0))
    $('habitat').scrollIntoView({ block: 'start', behavior: 'instant' });
}
async function applyCare(key, extra = 0) {
  let result;
  const ok = await update(
    (p) => (result = tend(p, key, Date.now(), extra)),
    key === 'dream' ? undefined : key,
    extra,
  );
  if (!ok || ['asleep', 'rested', 'shiny', 'full'].includes(result.note)) return;
  if (key !== 'love') {
    companion.act(
      (key === 'nap' && !pet.sleeping) || key === 'dream'
        ? 'wake'
        : ['fireflies', 'bubbles'].includes(key)
          ? 'play'
          : key,
      key === 'feed' ? foods[extra][2] : 0,
    );
    tone(key === 'wash' ? 740 : key === 'feed' ? 523 : 392);
  }
}
function suggest(kind) {
  if (!pet || game) return;
  if (displaySleeping) {
    openTray('dream');
    return;
  }
  if (kind === 'care') {
    const ready = advance(pet, Date.now());
    kind = ready.belly <= 96 ? 'feed' : ready.clean <= 96 ? 'wash' : ready.energy < 99 ? 'nap' : 'play';
  }
  if (kind === 'trip') {
    harbor.visit('map');
    return;
  }
  if (kind === 'love') {
    showScene();
    $('petTouch').focus({ preventScroll: true });
    tell(['Tap me or rub my head!', '¡Tócame o acaricia mi cabeza!']);
    return;
  }
  if (kind === 'fireflies') startGame('fireflies');
  else if (kind === 'nap') {
    tell(['Tuck me in with Nap.', 'Toca Siesta para arroparme.']);
    document.querySelector('[data-action=nap]').focus();
  } else if (kind === 'wash') {
    startGame('wash');
  } else openTray(kind);
}
$('wish').onclick = () => suggest(wishes[journey(pet).wishes % wishes.length][0]);
$('closeTray').onclick = () => openTray('');
function openTray(kind) {
  tray = kind;
  if (kind) $('thought').hidden = true;
  const box = $('trayContent');
  box.replaceChildren();
  $('tray').hidden = !kind;
  for (const b of $('actions').children) b.setAttribute('aria-pressed', String(b.dataset.action === kind));
  if (!kind) return;
  showScene();
  box.dataset.kind = kind;
  const v = life(pet);
  if (kind === 'feed') {
    setText('trayTitle', tr('Pick a snack', 'Elige la merienda'));
    setText(
      'trayNote',
      v.tastes & (1 << favorite(pet))
        ? tr('♥ Favorite snack gives double bond.', '♥ Su favorito da el doble de estrellas.')
        : tr(
            'Try different snacks to find a favorite.',
            'Prueba distintas comidas para descubrir su favorita.',
          ),
    );
    foods.forEach((item, i) => {
      const known = v.tastes & (1 << i),
        liked = known && i === favorite(pet);
      const b = btn('snack', '', () => {
        openTray('');
        showScene();
        applyCare('feed', i);
      });
      b.dataset.snack = i;
      b.append(
        icon(item[2]),
        el('b', '', local(item)),
        el('small', '', (liked ? '♥ ' : known ? '✓ ' : '') + '+' + item[3]),
      );
      box.append(b);
    });
  } else if (kind === 'play') {
    setText('trayTitle', tr('Play together', 'A jugar'));
    setText(
      'trayNote',
      tr(
        'Pop 10 bubbles. Fast chains earn more pearls! Best ',
        'Revienta 10 burbujas. ¡Suma combos y gana perlas! Récord ',
      ) + v.best,
    );
    for (const [id, name] of [
      ['bubbles', tr('Bubble rush', 'Burbujas')],
      ['fireflies', t('fireflies')],
      ['fetch', tr('Pearl fetch', 'Atrapar la perla')],
      ['loop', tr('Loop dive', 'Vuelta submarina')],
      ['free', tr('Blow bubbles', 'Hacer burbujas')],
    ]) {
      const b = btn('toy', name, () => {
        openTray('');
        if (id === 'bubbles' || id === 'fireflies') startGame(id);
        else {
          companion.trick(id === 'free' ? 'bubbles' : id);
          tone(550);
          showScene();
        }
      });
      b.dataset.trick = id;
      box.append(b);
    }
  } else {
    setText('trayTitle', tr('Dream time', 'Dulces sueños'));
    setText(
      'trayNote',
      tr(
        'Rest here or catch three dream stars for a full recharge.',
        'Descansa o atrapa tres estrellas para recuperar toda la energía.',
      ),
    );
    box.append(btn('toy', tr('✦ Catch dream stars', '✦ Atrapar estrellas'), () => startGame('dream')));
  }
  if ($('tray').getBoundingClientRect().bottom > innerHeight - (window.innerWidth < 850 ? 90 : 0))
    $('tray').scrollIntoView({ block: 'nearest', behavior: 'instant' });
}
async function action(key) {
  if (!pet || game || busy) return;
  if (tray === key) {
    openTray('');
    return;
  }
  openTray('');
  showScene();
  if (key === 'nap') {
    await applyCare('nap');
    if (displaySleeping) openTray('dream');
  } else if (key === 'wash') startGame(key);
  else openTray(key);
}
const rounds = {
  fireflies: [5, ['Fireflies', 'Luciérnagas'], ['Catch five fireflies!', '¡Atrapa cinco luciérnagas!']],
  bubbles: [10, ['Bubbles', 'Burbujas'], ['Pop the bubbles!', '¡Revienta las burbujas!']],
  wash: [5, ['Bath', 'Baño'], ['Rub or tap me to scrub!', '¡Frótame o tócame!']],
  dream: [3, ['Stars', 'Estrellas'], ['Catch the dream stars.', 'Atrapa las estrellas.']],
};
function startGame(kind) {
  if (!pet || game || busy || displaySleeping !== (kind === 'dream')) return;
  if (kind === 'wash' && advance(pet, Date.now()).clean > 96) {
    showScene();
    tell(['I’m sparkling clean!', '¡Ya estoy reluciente!']);
    return;
  }
  openTray('');
  companion.stopTrick();
  showScene();
  const points = [
    [20, 42],
    [72, 60],
    [42, 33],
    [82, 40],
    [29, 64],
    [58, 48],
    [69, 31],
    [17, 56],
    [50, 58],
    [30, 34],
  ];
  for (let i = points.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [points[i], points[j]] = [points[j], points[i]];
  }
  const [goal, title, hint] = rounds[kind];
  game = { kind, score: 0, goal, title, hint, points, born: pet.born, last: 0, combo: 0, pointsEarned: 0 };
  tone(622);
  render();
  if (kind === 'fireflies') $('bug').focus({ preventScroll: true });
  else if (kind === 'wash') {
    $('petTouch').focus({ preventScroll: true });
    companion.act('wash');
  } else nextTarget();
}
function nextTarget() {
  const dream = game.kind === 'dream',
    [x, y] = game.points[game.score];
  const b = btn('catchToy', dream ? '✦' : '', hit);
  b.id = 'target';
  b.dataset.type = game.kind;
  b.setAttribute('aria-label', local(game.title) + ' ' + (game.score + 1));
  b.style.left = x + '%';
  b.style.top = y + '%';
  $('habitat').append(b);
  b.focus({ preventScroll: true });
}
function stopGame() {
  game = null;
  $('target')?.remove();
  $('habitat').classList.remove('washing');
}
async function hit() {
  if (!game || busy) return;
  const g = game;
  $('target')?.remove();
  const now = performance.now();
  g.score++;
  g.combo = g.last && now - g.last < 1450 ? Math.min(3, g.combo + 1) : 1;
  g.pointsEarned += g.combo * 4;
  g.last = now;
  tone(470 + g.score * 60);
  if (g.kind === 'wash') companion.act('wash');
  if (g.score < g.goal) {
    if (g.kind === 'bubbles') {
      g.hint = ['Pop! ×' + g.combo + ' · ' + g.pointsEarned, '¡Pop! ×' + g.combo + ' · ' + g.pointsEarned];
    }
    render();
    if (['bubbles', 'dream'].includes(g.kind)) nextTarget();
    return;
  }
  stopGame();
  await applyCare(g.kind, g.kind === 'bubbles' ? g.pointsEarned : 0);
  if (displaySleeping) openTray('dream');
}
$('bug').onclick = hit;
$('quitPlay').onclick = () => {
  stopGame();
  say('calm');
  render();
  if (displaySleeping) openTray('dream');
};
function showDetails(mode) {
  if (!pet || game) return;

  const d = $('details'),
    box = $('detailsContent'),
    v = life(pet),
    j = journey(pet);
  box.replaceChildren();
  if (mode === 'photo') {
    setText('detailsTitle', tr('Lagoon postcard', 'Postal de la laguna'));
    const capture = pet;
    const canvas = el('canvas', 'snapshot'),
      poses = el('div', 'poses'),
      save = el('a', 'savePhoto', tr('Save postcard', 'Guardar postal'));
    canvas.setAttribute('aria-label', capture.name);
    save.download = 'Luma-Lagoon.png';
    const note = el(
      'p',
      '',
      tr(
        'Pick a pose. Your picture stays on this device.',
        'Elige una pose. Tu foto se guarda en este dispositivo.',
      ),
    );
    box.append(canvas, poses, save, note);
    let request = 0;
    async function choosePose(i) {
      const current = ++request;
      [...poses.children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
      save.removeAttribute('href');
      try {
        const buffer = el('canvas');
        await postcard(buffer, capture, lang, i);
        if (current !== request || !canvas.isConnected) return;
        canvas.width = buffer.width;
        canvas.height = buffer.height;
        canvas.getContext('2d').drawImage(buffer, 0, 0);
        save.href = buffer.toDataURL('image/png');
      } catch {
        note.textContent = tr(
          'Could not load the photo. Choose a pose to retry.',
          'Elige una pose para volver a intentar.',
        );
      }
    }
    [tr('Smile', 'Sonrisa'), tr('Wave', 'Saludo'), tr('Doze', 'Sueño'), tr('Swim', 'Nado')].forEach(
      (label, i) => poses.append(btn('toy', label, () => choosePose(i))),
    );
    choosePose(displaySleeping ? 2 : 1);
  } else if (mode === 'decor') {
    setText('detailsTitle', tr('Decorate', 'Decorar') + ' · ◈ ' + j.pearls);
    box.append(
      el(
        'p',
        '',
        tr(
          'Choose a spot, then a decoration. Tap again to put it away.',
          'Elige un lugar y un adorno. Toca de nuevo para guardarlo.',
        ),
      ),
    );
    const spots = el('div', 'spots'),
      grid = el('div', 'inventory');
    for (const [i, name] of [
      tr('Left', 'Izquierda'),
      tr('Island', 'Isla'),
      tr('Right', 'Derecha'),
    ].entries()) {
      const b = btn('spot', '', () => {
        slot = i;
        showDetails(mode);
      });
      b.setAttribute('aria-pressed', String(i === slot));
      if (v.slots[i]) b.append(icon(v.slots[i] + 7));
      else b.append(el('i', 'emptySpot', '+'));
      b.append(el('b', '', name));
      spots.append(b);
    }
    for (const [i, item] of objects.entries()) {
      const owned = v.owned & (1 << i),
        on = v.slots[slot] === i + 1;
      const b = btn('object', '', async () => {
        const ok = await update((p) => {
          const next = p && decorate(p, i, slot);
          return next && { pet: next, note: 'wave' };
        });
        if (ok) {
          tone(784);
          d.close();
          harbor.visit('lagoon');
          showScene();
        } else showDetails(mode);
      });
      b.dataset.item = i;
      b.setAttribute('aria-pressed', String(on));
      b.disabled = !owned && item[2] > j.pearls;
      b.append(
        icon(i + 8),
        el('b', '', local(item)),
        el('small', '', on ? tr('Remove', 'Quitar') : owned ? tr('Place', 'Colocar') : '◈ ' + item[2]),
      );
      grid.append(b);
    }
    box.append(
      spots,
      grid,
      el(
        'p',
        '',
        tr(
          'Earn pearls from wishes, bubble rush and expeditions.',
          'Gana perlas con deseos, burbujas y expediciones.',
        ),
      ),
    );
  } else {
    setText('detailsTitle', tr('My companion', 'Mi compañero'));
    const fig = el('div', 'petCard');
    const pic = el('div', 'petPic');
    pic.style.backgroundImage = 'url(' + pet.color + '.webp)';
    fig.append(
      pic,
      el('h3', '', pet.name),
      el('p', '', local(roles[level(pet)]) + ' · ' + local(traits[trait(pet)])),
    );
    box.append(fig);
    const stats = el('div', 'history');
    const fav = favorite(pet);
    for (const [key, value] of [
      [tr('Favorite', 'Favorito'), v.tastes & (1 << fav) ? local(foods[fav]) : '???'],
      [tr('Days together', 'Días juntos'), v.days],
      [tr('Games', 'Juegos'), v.games],
      [tr('Bubble record', 'Récord de burbujas'), v.best],
      [tr('Wishes', 'Deseos'), j.wishes],
      [tr('Treasures', 'Tesoros'), discoveries(j) + '/12'],
    ]) {
      const stat = el('div');
      stat.append(el('small', '', key), el('b', '', value));
      stats.append(stat);
    }
    box.append(
      stats,
      el(
        'p',
        '',
        tr(
          'Affection, games and expeditions shape my personality.',
          'Los mimos, juegos y viajes forman mi personalidad.',
        ),
      ),
    );
    const stages = el('div', 'ranks');
    milestones.forEach((stars, i) =>
      stages.append(
        el(
          'span',
          pet.bond >= stars ? 'achieved' : '',
          (pet.bond >= stars ? '✓ ' : '') + local(roles[i]) + ' · ' + stars + ' ✦',
        ),
      ),
    );
    box.append(stages);
  }
  if (!d.open) d.showModal();
}
$('closeDetails').onclick = () => $('details').close();
$('details').setAttribute('aria-labelledby', 'detailsTitle');
$('thought').onclick = () => action($('thought').dataset.need);
$('camera').onclick = () => showDetails('photo');
$('decorate').onclick = () => showDetails('decor');
$('wallet').onclick = () => showDetails('decor');
$('profileButton').onclick = () => showDetails('profile');
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || $('details').open || $('tripDialog').open) return;
  if (game) $('quitPlay').click();
  else openTray('');
});
$('hatchForm').onsubmit = async (event) => {
  event.preventDefault();
  const name = $('petName').value;
  if (
    await update((current) => (current ? null : { pet: hatch(name, eggColor, Date.now()), note: 'newPet' }))
  ) {
    companion.act('hatch');
    tone(784, 0.22);
    document.querySelector('[data-action="feed"]').focus({ preventScroll: true });
  }
};
$('lang').onclick = () => {
  lang = lang === 'en' ? 'es-MX' : 'en';
  window.NicoLocale?.choose(lang);
  render();
  if (tray) openTray(tray);
};
$('audio').onclick = () => {
  sound = !sound;
  tone(659);
  render();
};
for (const color of colors) {
  const button = document.createElement('button'),
    dot = document.createElement('i'),
    label = document.createElement('span');
  dot.className = 'eggDot';
  dot.style.backgroundColor = tones[color];
  button.dataset.color = color;
  button.className = 'eggChoice';
  button.append(dot, label);
  button.onclick = () => {
    eggColor = color;
    render();
    tone(440 + colors.indexOf(color) * 90);
  };
  $('eggs').append(button);
}
for (const [i, key] of actions.entries()) {
  const b = btn('action', '', () => action(key));
  b.dataset.action = key;
  const track = el('span', 'track');
  track.append(el('i'));
  b.append(icon(i), el('b'), track, el('small'));
  $('actions').append(b);
}
for (const key of ['love', 'care', 'play']) $('routine').append(btn('task', '', () => suggest(key)));
for (const [i, [x, y]] of [
  [10, 43],
  [19, 61],
  [25, 41],
  [75, 32],
  [61, 60],
  [78, 71],
  [84, 52],
  [38, 34],
  [93, 42],
].entries()) {
  const speck = document.createElement('i');
  speck.className = 'spark';
  speck.style.cssText = 'left:' + x + '%;top:' + y + '%;animation-delay:-' + i * 0.37 + 's';
  document.querySelector('.sky-dust').append(speck);
}
function sync() {
  if (document.hidden) return;
  if (saves && !unavailable) {
    try {
      pet = saves.read();
    } catch {
      unavailable = true;
    }
  }

  if (
    game &&
    (!pet || game.born !== pet.born || advance(pet, Date.now()).sleeping !== (game.kind === 'dream'))
  )
    stopGame();
  render();
}
document.addEventListener('visibilitychange', sync);
window.addEventListener('storage', sync);
window.addEventListener('pageshow', sync);
harbor = mountHarbor({
  current: () => pet,
  language: () => lang,
  update,
  tone,
  leaveFireflies: () => {
    stopGame();
    openTray('');
  },
});
companion = animateCompanion({
  stage,
  state: () => ({
    pet,
    eggColor,
    sleeping: displaySleeping,
    playing: !!game,
    bug: game?.kind === 'fireflies' ? game.points[game.score] : null,
    ...look,
  }),
  callPet: () => {
    say('call', 2);
    render();
  },
  petTap: async () => {
    if (game?.kind === 'wash') {
      hit();
      return;
    }
    if (!pet || busy || game || displaySleeping) return;
    companion.act('love');
    tone(660, 0.15);
    await applyCare('love');
  },
});
setInterval(() => {
  if (!document.hidden) render();
}, 1500);
sync();
if (displaySleeping) openTray('dream');
