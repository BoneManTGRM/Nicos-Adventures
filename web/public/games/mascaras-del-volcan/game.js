'use strict';
(() => {
  const get = (id) => document.getElementById(id),
    ring = get('ring'),
    ctx = ring.getContext('2d');
  const places = ['Tlalmanalco', 'Xochimilco', 'Puebla', 'Oaxaca', 'Ciudad de México'];
  const rivals = [
    'Coyote de Cobre',
    'Reina Relámpago',
    'Garza Nocturna',
    'Mamut de Obsidiana',
    'Rey del Cráter',
  ];
  const rivalIds = [1, 6, 2, 7, 3];
  const masks = [
    {
      id: 0,
      name: 'Rayo de Jade',
      short: 'Rayo',
      img: 'rayo.webp',
      finisher: 'Plancha del Volcán',
      en: 'An all-rounder with a flying body press.',
      es: 'Técnico completo con una plancha aérea.',
    },
    {
      id: 4,
      name: 'Ajolote Rosa',
      short: 'Ajolote',
      img: 'ajolote.webp',
      finisher: 'Salto del Ajolote',
      en: 'The fastest mask, with a high-flying springboard.',
      es: 'La más veloz, con un salto especial desde las cuerdas.',
    },
    {
      id: 5,
      name: 'El Mil Usos',
      short: 'Mil Usos',
      img: 'mil-usos.webp',
      finisher: 'Llave de Taller',
      en: 'A powerhouse with a rolling signature suplex.',
      es: 'Potencia y técnica con un súplex giratorio.',
    },
  ];
  const strings = {
    en: {
      tag: 'Three rivals. One championship belt. Step into the ring as Rayo de Jade.',
      start: 'Enter the ring',
      help: 'How to play',
      card: 'Tonight’s fight card',
      belt: 'Belts won',
      helpTitle: 'How to wrestle',
      ok: 'Got it',
      pause: 'Pause',
      resume: 'Resume',
      you: 'YOU',
      sound: 'Sound',
      on: 'on',
      off: 'off',
      bout: 'Bout',
      guard: 'Guard',
      strike: 'Chop',
      throw: 'Throw',
      pin: 'Pin',
      kick: 'Kick out',
      dive: 'Dive',
      next: 'Next arena',
      retry: 'Rematch',
      again: 'Defend the belt',
      back: 'Fight card',
      paused: 'Time out',
      pausedText: 'The referee has stopped the action.',
      win: 'Victory!',
      lost: 'Three-count!',
      champ: 'Champion!',
      wonText: 'Rayo de Jade wins by pinfall.',
      lostText: 'Your rival got the pin. Try a throw when they raise their guard.',
      champText: 'Rayo de Jade takes the Volcán championship belt!',
      stage: 'CHAMPIONSHIP TOUR',
      defaultTip: 'Move close to chop or throw.',
      range: 'Move closer to land your move.',
      charge: 'Fill Dive with chops, throws, or blocks.',
      ready: 'Dive ready! Tap to fly across the ring.',
      down: 'Get close and tap Pin!',
      youDown: 'Get ready to kick out!',
      closer: 'Move closer, then tap Pin.',
      escape: 'Kick-out!',
      counter: 'Blocked!',
      ref: 'Cover!',
      pinTip: 'Hold the cover for three.',
      warnStrike: 'CHOP',
      warnThrow: 'THROW',
      warnDive: 'DIVE',
      tap: 'Tap Kick out',
      escapesUsed: 'No kick-outs left.',
      rules: [
        ['Move', 'Hold ◀ or ▶, or use the arrow keys. Get close enough to reach your rival.'],
        [
          'Chop / Throw',
          'Tap Chop (X) for a quick hit. Throw (C) sends a nearby rival over your shoulder and breaks their guard.',
        ],
        [
          'Guard / Dive',
          'Hold Guard (Z) against chops. Back away from throws. At full gold meter, tap Dive (V) for a flying press.',
        ],
        [
          'Pin / Kick out',
          'After a knockdown, use Pin (C). A tired rival stays down for three. If you get pinned, tap Chop (X) quickly. You can escape twice per bout.',
        ],
      ],
    },
    es: {
      tag: 'Tres rivales. Un cinturón. Sube al cuadrilátero con la máscara de Rayo de Jade.',
      start: 'Subir al ring',
      help: 'Cómo jugar',
      card: 'Cartel de esta noche',
      belt: 'Cinturones',
      helpTitle: 'Cómo luchar',
      ok: 'Entendido',
      pause: 'Pausa',
      resume: 'Continuar',
      you: 'TÚ',
      sound: 'Sonido',
      on: 'sí',
      off: 'no',
      bout: 'Lucha',
      guard: 'Guardia',
      strike: 'Tajo',
      throw: 'Lanzar',
      pin: 'Cubrir rival',
      kick: 'Escapar',
      dive: 'Vuelo',
      next: 'Siguiente arena',
      retry: 'Revancha',
      again: 'Defender el título',
      back: 'Cartel',
      paused: 'Tiempo fuera',
      pausedText: 'El réferi ha detenido la lucha.',
      win: '¡Victoria!',
      lost: '¡Cuenta de tres!',
      champ: '¡Campeón!',
      wonText: 'Rayo de Jade gana por cuenta de tres.',
      lostText: 'Tu rival ganó. Prueba un lance cuando se cubra.',
      champText: '¡Rayo de Jade gana el cinturón del Volcán!',
      stage: 'GIRA POR EL CAMPEONATO',
      defaultTip: 'Acércate para dar un tajo o lanzar.',
      range: 'Acércate para conectar.',
      charge: 'Carga el vuelo con tajos, lances o bloqueos.',
      ready: '¡Vuelo listo! Toca para saltar desde lejos.',
      down: '¡Acércate y cubre al rival!',
      youDown: '¡Prepárate para escapar!',
      closer: 'Acércate para cubrir al rival.',
      escape: '¡Se zafa!',
      counter: '¡Bloqueo!',
      ref: '¡Espaldas planas!',
      pinTip: 'Mantén la cobertura hasta tres.',
      warnStrike: 'TAJO',
      warnThrow: 'LANCE',
      warnDive: 'VUELO',
      tap: 'Toca Escapar',
      escapesUsed: 'Ya usaste tus escapes.',
      rules: [
        ['Moverse', 'Mantén pulsado ◀ o ▶, o usa las flechas del teclado. Acércate a tu rival.'],
        [
          'Tajo / Lanzar',
          'Tajo (X) da un golpe rápido. Lanzar (C) manda al rival sobre tu hombro y rompe su guardia.',
        ],
        [
          'Guardia / Vuelo',
          'Mantén Guardia (Z) para bloquear tajos. Aléjate de los lances. Con la barra dorada llena, usa Vuelo (V) para una plancha.',
        ],
        [
          'Espaldas planas',
          'Al derribar al rival, cúbrelo con C. Si está agotado, el réferi contará tres. Si te cubre, pulsa Tajo (X) varias veces. Tienes dos escapes por lucha.',
        ],
      ],
    },
  };
  Object.assign(strings.en, {
    start: 'Start tour',
    card: 'Exhibition matches',
    mask: 'Choose your mask',
    difficulty: 'Difficulty',
    levels: ['Family', 'Arcade', 'Legend'],
    continue: 'Continue tour',
    explain: 'Pick any opponent for a single bout.',
    exhibition: 'Exhibition',
    points: 'Points',
    chain: 'Chop twice, then throw for a Hurricane!',
    combo: 'HURRICANE',
    spring: 'SPRINGBOARD',
    reversal: 'REVERSAL',
    rush: 'RUSH',
    rope: 'Rebound',
    ropeWait: 'Give the ropes a moment to settle.',
    charge: 'Try Dive near the ropes, or fill the gold meter.',
    guard: 'Guard',
    hits: 'hits',
    best: 'Best',
    record: 'Arena best',
    stars: 'stars',
    again: 'New tour',
    replay: 'Wrestle again',
    next: 'Next arena',
    youWin: 'wins by pinfall!',
    champion: 'wins the Volcán belt!',
    ready: 'Signature ready! Tap Dive.',
    ruleCombo:
      'Land two chops, then a throw for a Hurricane combo. Time a guard just before a hit for a reversal.',
    ruleRope:
      'Move to either set of ropes and tap Dive (V) for a springboard before the gold meter fills. At full meter, use your mask’s signature from anywhere.',
  });
  Object.assign(strings.es, {
    start: 'Iniciar gira',
    card: 'Luchas de exhibición',
    mask: 'Elige tu máscara',
    difficulty: 'Dificultad',
    levels: ['Familiar', 'Arcade', 'Leyenda'],
    continue: 'Continuar gira',
    explain: 'Elige un rival para una sola lucha.',
    exhibition: 'Exhibición',
    points: 'Puntos',
    chain: '¡Dos tajos y un lance para un Huracán!',
    combo: 'HURACÁN',
    spring: 'RESORTE',
    reversal: 'CONTRAATAQUE',
    rush: 'EMBESTIDA',
    rope: 'Resorte',
    ropeWait: 'Espera a que se estabilicen las cuerdas.',
    charge: 'Usa Vuelo cerca de las cuerdas o llena la barra dorada.',
    hits: 'golpes',
    best: 'Récord',
    record: 'Récord de la arena',
    stars: 'estrellas',
    again: 'Nueva gira',
    replay: 'Luchar otra vez',
    next: 'Siguiente arena',
    youWin: 'gana por cuenta de tres.',
    champion: 'gana el cinturón del Volcán.',
    ready: '¡Especial listo! Toca Vuelo.',
    ruleCombo:
      'Conecta dos tajos seguidos y un lance para un Huracán. Cúbrete justo antes de un golpe para contraatacar.',
    ruleRope:
      'Acércate a las cuerdas y toca Vuelo (V) para un resorte con la barra sin llenar. Con la barra llena puedes usar el especial desde cualquier punto.',
  });
  Object.assign(strings.en, {
    matchFormat: 'Match',
    tagFormat: 'Tag team',
    soloFormat: 'Singles',
    partnerLabel: 'Your partner',
    powers: {
      '0-4': 'A double dive deals the most damage.',
      '0-5': 'A double slam keeps the rival down longer.',
      '4-5': 'A tandem dropkick gives you a head start on your next special.',
    },
    tagRules:
      'Tap Tag (B) to switch wrestlers. Your partner recovers in the corner. Tag with full Dive for your team finisher. During a pin, tap Save for one rescue per team per bout.',
    teamGoal: 'Choose your duo. One three-count wins the match.',
    teamCard: 'Pick an opposing team for one match.',
    reserve: 'Your corner',
    cpuReserve: 'CPU corner',
    tagButton: 'Tag',
    duoButton: 'Team finisher',
    saveButton: 'Save!',
    usedSave: 'Save used',
    relay: 'Tag!',
    rescue: 'Pin broken!',
    tagCooldown: 'Your corner needs a moment.',
    tagOpening: 'Tag when you are on your feet and your rival is standing.',
    teamTip: 'Tap Tag to bring in your partner.',
    duoTip: 'Full meter! Tap Team finisher or use Dive.',
    saveTip: 'Tap Save for a rescue, or tap Kick out.',
    teamWins: 'win by pinfall!',
    teamChamp: 'win the Volcán belts!',
    champPlural: 'Champions!',
    nextTeam: 'Next team',
  });
  Object.assign(strings.es, {
    matchFormat: 'Lucha',
    tagFormat: 'Parejas',
    soloFormat: 'Individual',
    partnerLabel: 'Tu pareja',
    powers: {
      '0-4': 'Una doble plancha causa el mayor daño.',
      '0-5': 'Un doble azotón deja al rival más tiempo en la lona.',
      '4-5': 'Unas patadas dobles recargan parte del próximo especial.',
    },
    tagRules:
      'Toca Relevo (B) para cambiar de luchador. Tu pareja recupera energía en la esquina. Da el relevo con Vuelo lleno para el remate en pareja. Si te cubren, toca Salvar. Cada equipo tiene un rescate por lucha.',
    teamGoal: 'Arma tu pareja. Una cuenta de tres decide la lucha.',
    teamCard: 'Elige una pareja rival para una lucha.',
    reserve: 'Tu esquina',
    cpuReserve: 'Esquina rival',
    tagButton: 'Relevo',
    duoButton: 'Remate doble',
    saveButton: '¡Salvar!',
    usedSave: 'Rescate usado',
    relay: '¡Relevo!',
    rescue: '¡Rompe la cuenta!',
    tagCooldown: 'Tu esquina necesita un momento.',
    tagOpening: 'Da el relevo cuando tú y tu rival estén de pie.',
    teamTip: 'Toca Relevo para llamar a tu pareja.',
    duoTip: '¡Barra llena! Usa Remate doble o Vuelo.',
    saveTip: 'Toca Salvar para el rescate o pulsa Escapar.',
    teamWins: 'ganan por cuenta de tres.',
    teamChamp: 'ganan los cinturones del Volcán.',
    champPlural: '¡Campeones!',
    nextTeam: 'Siguiente pareja',
  });
  function saved(key, alt) {
    try {
      return localStorage.getItem('volcan.' + key) ?? alt;
    } catch {
      return alt;
    }
  }
  function persist(key, val) {
    try {
      localStorage.setItem('volcan.' + key, val);
    } catch {}
  }
  const queryLang = window.NicoLocale?.preferred || new URLSearchParams(location.search).get('lang');
  let lang =
    queryLang === 'es-MX' || queryLang === 'es'
      ? 'es'
      : queryLang === 'en'
        ? 'en'
        : saved('lang', 'en') === 'es'
          ? 'es'
          : 'en';
  let sound = saved('sound', '1') !== '0',
    belts = Number(saved('belts', '0')) || 0;
  function readObj(key) {
    try {
      return JSON.parse(saved(key, 'null'));
    } catch {
      return null;
    }
  }
  const countWords = { en: ['', 'One!', 'Two!', 'Three!'], es: ['', '¡Uno!', '¡Dos!', '¡Tres!'] };
  const tr = (en, es) => (lang === 'es' ? es : en);
  const node = (tag, txt = '', cls = '') => {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = txt;
    return el;
  };
  const art = (src) => {
    const img = node('img');
    img.alt = '';
    img.src = src;
    return img;
  };
  const text = (id, value) => {
    if (get(id).textContent !== value) get(id).textContent = value;
  };
  const setImage = (id, img) => {
    if (get(id).getAttribute('src') !== img) get(id).src = img;
  };
  const names = ['Coyote', 'Reina', 'Garza', 'Mamut', 'Rey'];
  const abilities = [
    ['Fast feet and stronger chops.', 'Pasos rápidos y tajos más fuertes.'],
    ['Extra damage on aerial moves.', 'Ataques aéreos más fuertes.'],
    ['More time for powerful reversals.', 'Más tiempo para contraatacar con fuerza.'],
    ['Takes 24% less damage.', 'Recibe un 24% menos de daño.'],
    ['Hurricane combos hit much harder.', 'Combos de Huracán más potentes.'],
  ];
  const finishers = ['Luna de Cobre', 'Rayo Imperial', 'Ala Nocturna', 'Avalancha Negra', 'Erupción Real'];
  rivalIds.forEach((id, i) =>
    masks.push({
      id,
      name: rivals[i],
      short: names[i],
      img: 'card-' + i + '.webp',
      finisher: finishers[i],
      en: abilities[i][0],
      es: abilities[i][1],
    }),
  );
  masks[0].en = 'Builds Dive faster with every hit.';
  masks[0].es = 'Carga el vuelo más rápido con cada golpe.';
  const maskOf = (id) => masks.find((m) => m.id === id);
  const nameOf = (id) => maskOf(id).name;
  let level = saved('level', 'family');
  if (!['family', 'arcade', 'legend'].includes(level)) level = 'family';
  let records = readObj('records2');
  if (!records || typeof records !== 'object' || Array.isArray(records)) records = {};
  let checkpoint = readObj('tour2');
  if (!VolcanCareer.validTour(checkpoint)) checkpoint = null;
  const owned = VolcanCareer.collection(records, belts, checkpoint);
  const legacyUnlocks = readObj('masks');
  if (Array.isArray(legacyUnlocks))
    for (const id of legacyUnlocks) if (LuchaBout.validMask(id)) owned.add(id);
  if (checkpoint) persist('masks', JSON.stringify([...owned]));
  let selected = maskOf(Number(saved('mask', '0')));
  if (!owned.has(selected?.id)) selected = masks[0];
  let format = saved('format', 'team') === 'solo' ? 'solo' : 'team';
  function otherMask(id, preferred) {
    return (
      masks.find((m) => owned.has(m.id) && m.id === preferred && m.id !== id) ||
      masks.find((m) => m.id !== id)
    );
  }
  let partner = otherMask(selected.id, Number(saved('partner', '4')));
  const pairKey = () => teamStyle(selected.id, partner.id);
  if (checkpoint) {
    checkpoint.format = checkpoint.format === 'team' ? 'team' : 'solo';
    checkpoint.partner = otherMask(checkpoint.mask, checkpoint.partner).id;
  }
  let daily = null,
    previousPick = null,
    unlocked = null,
    boost = '',
    nextBoost = 'spark',
    dailyRecord = readObj('daily'),
    matchedGoal = false,
    newBest = false;
  const goalText = (goal) =>
    [
      tr('Time a perfect pin', 'Logra una cuenta perfecta'),
      tr('Chain 3 hits', 'Encadena 3 golpes'),
      tr('Land a signature', 'Conecta un especial'),
      tr('Land 2 throws', 'Haz 2 lances'),
    ][goal];
  let tour = true,
    bout = null,
    paused = false,
    won = false,
    active = false,
    raf = 0,
    previous = 0,
    buffer = 0,
    uiStamp = '',
    announceUntil = 0,
    tipKey = '',
    tipUntil = 0,
    shake = 0;
  let bursts = [],
    particles = [],
    ghosts = [],
    ghostTime = 0;
  const audio = new LuchaAudio({ enabled: sound });
  const inputs = new Map(),
    buttons = {};
  let official,
    finishSeconds = 0,
    awaitingResult = false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t = (k) => strings[lang][k];
  function selectMask(id, slot) {
    if (!owned.has(id)) return;
    const old = selected;
    if (slot === 'partner') {
      if (id === selected.id) selected = partner;
      partner = maskOf(id);
    } else {
      selected = maskOf(id);
      partner = otherMask(id, partner === selected ? old.id : partner.id);
    }
    persist('mask', String(selected.id));
    persist('partner', String(partner.id));
    get('book').close();
    labels();
  }
  function selectFormat(value) {
    format = value;
    persist('format', format);
    labels();
  }
  get('tagFormat').onclick = () => selectFormat('team');
  get('soloFormat').onclick = () => selectFormat('solo');
  function markRound(round) {
    checkpoint = round
      ? { round, mask: selected.id, level, format, partner: partner.id, boost: nextBoost }
      : null;
    persist('tour2', JSON.stringify(checkpoint));
  }
  function stars() {
    return won
      ? 1 +
          Number(bout.hero.hp >= 48) +
          Number(
            bout.stats.counters + bout.stats.specials + bout.stats.springs > 0 ||
              bout.stats.bestChain >= 3 ||
              bout.stats.perfects > 0,
          )
      : 0;
  }
  function recordKey(i) {
    return (format === 'team' ? 'team:' : '') + level + ':' + i;
  }
  function offerings() {
    const team = format === 'team',
      style = pairKey();
    text('formatLabel', t('matchFormat'));
    text('tagFormat', t('tagFormat'));
    text('soloFormat', t('soloFormat'));
    get('tagFormat').setAttribute('aria-pressed', String(team));
    get('soloFormat').setAttribute('aria-pressed', String(!team));
    get('partnerPick').hidden = !team;
    text('partnerLabel', tr('Partner', 'Pareja'));
    setImage('partnerArt', partner.img);
    text('partnerShort', partner.short);
    setImage('playerArt', selected.img);
    text('playerShort', team ? selected.short : selected.name);
    text('teamName', team ? moveName(volcanPairs[style].name) : moveName(selected.finisher));
    text('teamPower', team ? t('powers')[style] : selected[lang]);
    text('chooseMask', tr('Your mask', 'Tu máscara'));
    text('levelLabel', t('difficulty'));
    setImage('posterArt', selected.img);
    get('posterArt').alt = selected.name;
    text('signature', selected.name);
    text('signatureSub', moveName(selected.finisher));
    text('explain', tr('Tap a poster to fight', 'Toca un cartel para luchar'));
    get('level').value = level;
    Array.from(get('level').options).forEach((o, i) => (o.textContent = t('levels')[i]));
    text('collection', tr('Masks', 'Máscaras') + '  ' + owned.size + '/8  ›');
    get('continueTour').hidden = !checkpoint;
    if (checkpoint) {
      text('continueTour', t('continue') + '  ·  ' + (checkpoint.round + 1) + '/5  ›');
      text('start', tr('New tour', 'Nueva gira'));
    } else text('start', t('start') + '   ›');
    text('help', tr('How to play', 'Cómo jugar'));
    text('albumTitle', tr('Title cabinet', 'Trofeos'));
    const total = places.reduce((n, _, i) => n + Math.min(3, Number(records[recordKey(i)]?.stars) || 0), 0);
    text('career', '★ ' + total + '/15   ·   ' + t('belt') + ' ' + belts);
    const d = VolcanCareer.daily();
    get('duel').replaceChildren(art(maskOf(d.mask).img), art(maskOf(rivalIds[d.round]).img));
    text('dailyTitle', tr('Daily showdown', 'Duelo diario'));
    text(
      'dailyInfo',
      dailyRecord?.key === d.key
        ? t('best') + ' ' + dailyRecord.points + '  ·  ' + (dailyRecord.done ? '★' : goalText(d.goal))
        : goalText(d.goal) + ' · +500',
    );
  }
  const book = get('book'),
    pages = get('pages');
  function openBook(title) {
    text('bookTitle', title);
    pages.replaceChildren();
    get('closeBook').setAttribute('aria-label', tr('Close', 'Cerrar'));
    book.showModal();
    book.scrollTop = 0;
  }
  get('closeBook').onclick = () => book.close();
  function roster(slot) {
    openBook(slot === 'partner' ? t('partnerLabel') : t('mask'));
    pages.append(
      node(
        'p',
        tr('Win at each arena to unlock its headliner.', 'Gana en cada arena para desbloquear su estrella.'),
      ),
    );
    const grid = node('div', '', 'roster');
    for (const m of masks) {
      const picked = m === (slot === 'partner' ? partner : selected);
      const btn = node('button');
      btn.dataset.mask = m.id;
      btn.setAttribute('aria-pressed', String(picked));
      btn.disabled = !owned.has(m.id);
      const desc = node('span');
      desc.append(
        node('b', (picked ? '✓ ' : '') + m.name),
        node('small', btn.disabled ? tr('Win in ', 'Gana en ') + places[rivalIds.indexOf(m.id)] : m[lang]),
      );
      btn.append(art(m.img), desc);
      btn.onclick = () => selectMask(m.id, slot);
      grid.append(btn);
    }
    pages.append(grid);
  }
  for (const id of ['collection', 'playerPick', 'partnerPick'])
    get(id).onclick = () => roster(id === 'partnerPick' ? 'partner' : 'player');
  get('album').onclick = () => {
    openBook(t('stage'));
    pages.append(
      node(
        'p',
        t(format === 'team' ? 'tagFormat' : 'soloFormat') +
          ' · ' +
          get('level').selectedOptions[0].textContent +
          ' · ' +
          t('belt') +
          ' ' +
          belts,
      ),
    );
    if (checkpoint)
      pages.append(
        node('h3', t('continue') + ' · ' + places[checkpoint.round] + ' · ' + nameOf(checkpoint.mask)),
      );
    for (const [i, place] of places.entries()) {
      const rec = records[recordKey(i)],
        row = node('div', '', 'record');
      const count = Math.max(0, Math.min(3, Number(rec?.stars) || 0));
      row.append(
        art(maskOf(rivalIds[i]).img),
        node('b', place),
        node('span', '★'.repeat(count) + '☆'.repeat(3 - count) + '  ·  ' + (Number(rec?.points) || 0)),
      );
      pages.append(row);
    }
    pages.append(
      node(
        'p',
        tr(
          'One star for victory, one for finishing with at least 48 health and one for a combo, reversal, special, rebound or perfect pin.',
          'Una estrella por ganar, otra por terminar con 48 de vida o más y otra por combo, contraataque, especial, resorte o cuenta perfecta.',
        ),
      ),
    );
  };
  function dailyIntro() {
    const d = VolcanCareer.daily();
    openBook(tr('Daily showdown', 'Duelo diario'));
    const hero = maskOf(d.mask),
      rival = maskOf(rivalIds[d.round]);
    const shots = node('div', '', 'versusArt');
    shots.append(art(hero.img), node('b', 'VS'), art(rival.img));
    pages.append(
      shots,
      node('h3', hero.name + ' vs. ' + rival.name),
      node('p', places[d.round] + ' · Arcade · ' + t('soloFormat')),
      node(
        'p',
        tr(
          'Win and complete the goal for 500 extra points. You can borrow this mask today.',
          'Gana y cumple la meta para sumar 500 puntos. Hoy puedes usar esta máscara.',
        ),
      ),
      node('h3', '★ ' + goalText(d.goal)),
    );
    if (dailyRecord?.key === d.key)
      pages.append(node('p', t('best') + ' ' + dailyRecord.points + (dailyRecord.done ? '  ✓' : '')));
    const play = node('button', tr('Start challenge', 'Iniciar reto'), 'primary');
    play.id = 'challenge';
    play.onclick = () => {
      book.close();
      previousPick = { selected, format, level };
      daily = d;
      tour = false;
      format = 'solo';
      level = 'arcade';
      selected = hero;
      launch(d.round);
    };
    pages.append(play);
  }
  get('daily').onclick = dailyIntro;
  function drawCards() {
    const root = get('lineup');
    root.replaceChildren();
    places.forEach((place, i) => {
      const team = format === 'team';
      const [a, b] = LuchaBout.opposition(i, team ? [selected.id, partner.id] : [selected.id]);
      const card = node('button', '', 'rivalCard');
      const image = art(maskOf(a).img),
        frame = node('div', '', 'rivalArt');
      frame.append(image);
      if (team) frame.append(art(maskOf(b).img));
      const pairing = team ? maskOf(a).short + ' + ' + maskOf(b).short : nameOf(a);
      const desc = node('div', '', 'rivalDesc');
      desc.append(node('b', place), node('small', pairing));
      const rec = records[recordKey(i)];
      if (rec?.stars)
        desc.append(
          node('em', '★'.repeat(Math.min(3, Math.max(0, Number(rec.stars) || 0))) + ' · ' + rec.points),
        );
      card.append(frame, desc);
      card.onclick = () => {
        tour = false;
        launch(i);
      };
      card.setAttribute('aria-label', t('exhibition') + ' · ' + pairing + ', ' + place);
      root.append(card);
    });
  }
  const moveName = value => tr(({'Plancha del Volcán':'Volcano Dive','Salto del Ajolote':'Axolotl Leap','Llave de Taller':'Workshop Lock','Luna de Cobre':'Copper Moon','Rayo Imperial':'Imperial Lightning','Ala Nocturna':'Night Wing','Avalancha Negra':'Black Avalanche','Erupción Real':'Royal Eruption','Eclipse Doble':'Double Eclipse','La Campana de Hierro':'Iron Bell','Órbita Rosa':'Pink Orbit'})[value]||value,value);
  function labels() {
    const brand=document.querySelector('.brand');
    brand.setAttribute('aria-label',tr('Nico’s World','El Mundo de Nico'));
    brand.querySelector('span').firstChild.nodeValue=tr('NICO’S WORLD ','EL MUNDO DE NICO ');
    brand.querySelector('b').textContent=tr('ARCADE','JUEGOS');
    document.querySelector('.eyebrow').textContent=tr('★  MEXICAN WRESTLING  ★','★  LUCHA LIBRE MEXICANA  ★');
    buttons.left.setAttribute('aria-label', tr('Move left', 'Moverse a la izquierda'));
    buttons.right.setAttribute('aria-label', tr('Move right', 'Moverse a la derecha'));
    document.documentElement.lang = lang === 'es' ? 'es-MX' : 'en';
    document.title = tr('Máscaras del Volcán · Nico’s World Arcade', 'Máscaras del Volcán · El Mundo de Nico');
    get('lang').lang = tr('es-MX', 'en');
    ring.setAttribute('aria-label', tr('Lucha libre wrestling ring', 'Ring de lucha libre'));
    get('trophy').setAttribute('aria-label', tr('Volcán championship belt', 'Cinturón del Volcán'));
    get('chargeLabel').textContent = t('warnDive');
    get('lang').textContent = lang === 'en' ? 'ES' : 'EN';
    get('lang').setAttribute('aria-label', lang === 'en' ? 'Cambiar a español' : 'Switch to English');
    get('sound').textContent = t('sound') + ' ' + t(sound ? 'on' : 'off');
    get('sound').setAttribute('aria-pressed', String(sound));
    get('sound').setAttribute('aria-label', get('sound').textContent);
    for (const [id, key] of Object.entries({
      start: 'start',
      help: 'help',
      cardtitle: 'card',
      helpTitle: 'helpTitle',
      closeHelp: 'ok',
      you: 'you',
      oQuit: 'back',
      pause: 'pause',
    }))
      get(id).textContent = t(key);
    get('career').textContent = belts ? t('belt') + ' · ' + belts : '';
    const rules = t('rules').map((pair) => pair.slice());
    rules[3][1] = tr(
      'Use Pin (C) after a knockdown. A three-count wins. If pinned, tap Kick out (X) repeatedly. You get two escapes per bout.',
      'Usa Cubrir (C) al derribar al rival. La cuenta de tres gana. Si te cubren, pulsa Escapar (X) varias veces. Tienes dos escapes por lucha.',
    );
    rules[2][1] =
      tr(
        'Hold Guard against chops or dives. Step back from throws. ',
        'Mantén Guardia ante tajos y vuelos. Aléjate de los lances. ',
      ) + t('ruleRope');
    rules.push(
      [
        tr('Perfect pin', 'Cuenta perfecta'),
        tr(
          'Pin at 19 health or less, or tap Pin again on gold to hold a rival with up to 39. On defense, tap Kick out on gold for an instant escape.',
          'Cubre cuando le queden 19 de vida o menos. Toca de nuevo en dorado para cubrir hasta con 39. Acierta en dorado para escapar al instante.',
        ),
      ],
      [
        tr('Crowd', 'Afición'),
        tr(
          'Mix up moves to fill the crowd meter for 8 seconds of double points and 35 extra Dive. Family mode helps you move into range.',
          'Alterna movimientos para llenar la barra de afición. Ganas puntos dobles por 8 segundos y 35 de vuelo. El modo familiar te ayuda a acercarte.',
        ),
      ],
    );
    rules.splice(2, 0, [lang === 'en' ? 'Combos & reversals' : 'Combos y contraataques', t('ruleCombo')]);
    rules.push([t('tagFormat'), t('tagRules')]);
    get('ruleList').replaceChildren(
      ...rules.map(([name, txt]) => {
        const p = document.createElement('p'),
          b = document.createElement('b');
        b.textContent = name + '. ';
        p.append(b, txt);
        return p;
      }),
    );
    uiStamp = '';
    if (active) {
      get('stage').textContent = daily
        ? tr('Daily', 'Diario')
        : tour
          ? t('bout') + ' ' + (bout.round + 1) + ' / 5'
          : t('exhibition');
      if (paused || (bout.mode === 'end' && !awaitingResult)) showOverlay();
      setHUD();
    } else {
      offerings();
      drawCards();
    }
  }
  get('level').onchange = () => {
    level = get('level').value;
    persist('level', level);
    labels();
  };
  get('sound').onclick = () => {
    sound = !sound;
    persist('sound', sound ? '1' : '0');
    audio.setEnabled(sound);
    audio.unlock();
    labels();
  };
  get('lang').onclick = () => {
    lang = lang === 'en' ? 'es' : 'en';
    window.NicoLocale?.choose(lang);
    persist('lang', lang);
    labels();
  };
  get('help').onclick = () => get('rules').showModal();
  get('closeHelp').onclick = () => get('rules').close();
  function clearInputs() {
    inputs.clear();
    for (const b of Object.values(buttons)) b.classList.remove('pressed');
  }
  function banner(text, secs) {
    get('announce').textContent = text;
    announceUntil = bout.time + secs;
  }
  function hint(key, secs = 1.4) {
    tipKey = key;
    tipUntil = bout.time + secs;
  }
  function sparks(x, y, col, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 2 * (i / n) + Math.random() * 0.45,
        sp = 34 + Math.random() * 120;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 22,
        life: 0.24 + Math.random() * 0.26,
        col,
      });
    }
  }
  function onEvent(ev, arg) {
    official.notice(ev, arg, bout);
    if (ev === 'bell' || ev === 'kickout') audio.scene('fight', bout.round);
    else if (ev === 'pin') audio.scene('pin', bout.round);
    else if (ev === 'end') audio.scene('finished', bout.round);
    audio.event(ev, arg);
    switch (ev) {
      case 'exchangeStart':
        if (arg.kind === 'save') audio.scene('fight', bout.round);
        audio.event(arg.kind === 'duo' ? 'combo' : arg.kind === 'save' ? 'roar' : 'spring');
        banner(
          arg.kind === 'duo' ? moveName(bout.pair.name) : t(arg.kind === 'save' ? 'rescue' : 'relay'),
          arg.kind === 'duo' ? 1.16 : 0.75,
        );
        break;
      case 'exchangeHit':
        if (arg.kind === 'duo')
          bursts.push({ x: bout.rival.x, y: 204, life: 0.56, good: true, value: bout.pair.damage });
        audio.event(arg.kind === 'duo' ? 'land' : arg.kind === 'save' ? 'roar' : 'block');
        if (arg.kind === 'duo') shake = reduced ? 0 : 6;
        break;
      case 'fever':
        audio.event('roar');
        banner(tr('PARTY!  ×2', '¡FIESTA!  ×2'), 1);
        break;
      case 'perfect':
        audio.event('combo');
        banner(tr('Perfect!', '¡Perfecto!'), 0.47);
        break;
      case 'missBeat':
        audio.event('block');
        break;
      case 'bell':
        banner(tr('Wrestle!', '¡Lucha!'), 0.84);
        break;
      case 'impact': {
        bursts.push({ x: arg.def.x, y: 215, life: 0.56, good: arg.def === bout.rival, value: arg.amount });
        const heavy = arg.kind !== 'strike';
        shake = reduced ? 0 : heavy ? 6 : 2;
        sparks(arg.def.x, 252, heavy ? '#ffc23e' : '#fff5b6', heavy ? 17 : 9);
        break;
      }
      case 'land':
        shake = reduced ? 0 : 6;
        sparks(arg.x, 350, '#fbe3a0', 19);
        break;
      case 'block':
        sparks(arg.x + arg.face * 22, 249, '#9afbe9', 8);
        banner(t('counter'), 0.38);
        break;
      case 'counter':
        sparks(arg.x + arg.face * 17, 252, '#72ffdf', 18);
        banner(t('reversal'), 0.68);
        break;
      case 'air':
        if (arg === bout.hero) banner(tr('', '¡') + moveName(maskOf(arg.id).finisher) + '!', 0.8);
        break;
      case 'spring':
        banner(tr('', '¡') + t('spring') + '!', 0.6);
        break;
      case 'chain':
        hint('chain', 1.8);
        break;
      case 'combo':
        banner(tr('', '¡') + t('combo') + ' ×' + arg + '!', 0.85);
        break;
      case 'down':
        hint(arg ? 'youDown' : 'down', 2);
        break;
      case 'hint':
        hint(arg);
        break;
      case 'pin':
        banner(t('ref'), 0.84);
        break;
      case 'count':
        banner(countWords[lang][arg], 0.85);
        break;
      case 'kickout':
        banner(t('escape'), 0.8);
        break;
      case 'end':
        finish(arg);
        break;
    }
  }
  function finish(winner) {
    won = winner;
    matchedGoal = daily && won && VolcanCareer.goalDone(daily.goal, bout.stats);
    if (matchedGoal) bout.stats.points += 500;
    newBest = false;
    if (won) {
      const key = recordKey(bout.round),
        prior = records[key] || {};
      newBest =
        bout.stats.points >
        (daily ? (dailyRecord?.key === daily.key ? dailyRecord.points : 0) : prior.points || 0);
      if (daily) {
        const old = dailyRecord?.key === daily.key ? dailyRecord : null;
        dailyRecord = {
          key: daily.key,
          points: Math.max(old?.points || 0, bout.stats.points),
          done: matchedGoal || !!old?.done,
        };
        persist('daily', JSON.stringify(dailyRecord));
      }
      records[key] = {
        points: Math.max(prior.points || 0, bout.stats.points - (matchedGoal ? 500 : 0)),
        stars: Math.max(prior.stars || 0, stars()),
      };
      persist('records2', JSON.stringify(records));
      const prize = rivalIds[bout.round];
      if (!owned.has(prize)) {
        owned.add(prize);
        persist('masks', JSON.stringify([...owned]));
        unlocked = maskOf(prize);
      }
      if (tour) {
        if (bout.round === 4) {
          belts++;
          persist('belts', String(belts));
          markRound(0);
        } else markRound(bout.round + 1);
      }
    }
    clearInputs();
    setHUD();
    awaitingResult = true;
    finishSeconds = 0;
  }
  function resultsPanel() {
    const box = get('earned'),
      choices = get('boosts');
    box.replaceChildren();
    choices.replaceChildren();
    choices.hidden = paused || !won || !tour || bout.round === 4;
    if (paused) {
      const how = node('button', t('help'), 'textbutton');
      how.onclick = () => get('rules').showModal();
      const language = node('button', tr('Español', 'English'), 'textbutton');
      language.lang = get('lang').lang;
      language.onclick = get('lang').onclick;
      const volume = node('button', get('sound').textContent, 'textbutton');
      volume.onclick = get('sound').onclick;
      box.append(how, language, volume);
    } else if (won) {
      if (newBest) text('scoreline', get('scoreline').textContent + tr(' · New best!', ' · ¡Récord!'));
      if (unlocked)
        box.append(art(unlocked.img), node('b', tr('Unlocked', 'Desbloqueo') + ' · ' + unlocked.name));
      if (daily) box.append(node('p', goalText(daily.goal) + (matchedGoal ? '  ✓ +500' : '  —')));
    }
    if (!choices.hidden) {
      choices.append(
        node('b', tr('Pick a boost for the next arena', 'Elige una ventaja para la siguiente arena')),
      );
      for (const [id, label, desc] of [
        ['spark', tr('Spark', 'Chispa'), '+35 ' + t('dive')],
        ['iron', tr('Iron', 'Hierro'), tr('−22% damage', '−22% daño')],
        ['fans', tr('Fans', 'Afición'), tr('+6 crowd / hit', '+6 ánimo / golpe')],
      ]) {
        const b = node('button');
        b.dataset.boost = id;
        b.setAttribute('aria-pressed', String(nextBoost === id));
        b.append(node('b', label), node('small', desc));
        b.onclick = () => {
          nextBoost = id;
          markRound(bout.round + 1);
          for (const other of choices.querySelectorAll('button'))
            other.setAttribute('aria-pressed', String(other === b));
        };
        choices.append(b);
      }
    }
  }
  function startTour() {
    if (!checkpoint) {
      tour = true;
      launch(0);
      return;
    }
    openBook(tr('Start a new tour?', '¿Iniciar otra gira?'));
    pages.append(
      node(
        'p',
        nameOf(checkpoint.mask) + ' · ' + places[checkpoint.round] + ' · ' + (checkpoint.round + 1) + '/5',
      ),
      node(
        'p',
        tr(
          'Your current tour will be replaced. Masks, stars and titles stay yours.',
          'Se reemplazará tu gira actual. Conservarás máscaras, estrellas y títulos.',
        ),
      ),
    );
    const resume = node('button', t('continue'), 'primary'),
      replace = node('button', tr('Replace tour', 'Reiniciar'), 'textbutton');
    resume.onclick = () => {
      book.close();
      get('continueTour').click();
    };
    replace.onclick = () => {
      book.close();
      tour = true;
      markRound(0);
      launch(0);
    };
    pages.append(resume, replace);
  }
  function launch(round) {
    unlocked = null;
    matchedGoal = false;
    newBest = false;
    nextBoost = 'spark';
    boost =
      tour && round > 0 && checkpoint?.round === round && ['spark', 'iron', 'fans'].includes(checkpoint.boost)
        ? checkpoint.boost
        : '';
    announceUntil = 0;
    audio.unlock();
    audio.scene('intro', round);
    cancelAnimationFrame(raf);
    const Engine = format === 'team' ? LuchaTeamBout : LuchaBout;
    bout = new Engine(round, onEvent, daily ? VolcanCareer.sequence(daily.seed) : Math.random, {
      boost,
      hero: selected.id,
      partner: partner.id,
      level,
    });
    setImage('introLeft', selected.img);
    setImage('introRight', maskOf(bout.rival.id).img);
    text('leftName', bout.partner ? selected.short + ' + ' + partner.short : selected.name);
    text(
      'rightName',
      bout.partner
        ? maskOf(bout.rival.id).short + ' + ' + maskOf(bout.opponentPartner.id).short
        : nameOf(bout.rival.id),
    );
    official = new window.LuchaOfficial();
    finishSeconds = 0;
    awaitingResult = false;
    cameraZoom = 1;
    cameraX = 400;
    cameraTime = 0;
    window.prepareLuchadores([
      bout.hero.id,
      bout.rival.id,
      ...(bout.partner ? [bout.partner.id, bout.opponentPartner.id] : []),
    ]);
    document.body.classList.toggle('team-mode', format === 'team');
    get('teamHud').hidden = format !== 'team';
    active = true;
    paused = false;
    won = false;
    bursts = [];
    particles = [];
    ghosts = [];
    ghostTime = 0;
    shake = 0;
    clearInputs();
    buffer = 0;
    previous = 0;
    uiStamp = '';
    tipKey = '';
    tipUntil = 0;
    get('home').hidden = true;
    get('match').hidden = false;
    overlay(false);
    get('announce').textContent = '';
    document.body.classList.add('ingame');
    get('venue').textContent = places[round];
    labels();
    window.scrollTo(0, 0);
    setHUD();
    draw();
    raf = requestAnimationFrame(frame);
  }
  function showHome() {
    active = false;
    if (previousPick) {
      ({ selected, format, level } = previousPick);
      previousPick = null;
      daily = null;
    }
    overlay(false);
    audio.scene('home');
    cancelAnimationFrame(raf);
    clearInputs();
    get('home').hidden = false;
    get('match').hidden = true;
    document.body.classList.remove('ingame', 'team-mode');
    labels();
    get('start').focus({ preventScroll: true });
  }
  function overlay(open) {
    get('battleOverlay').hidden = !open;
    for (const el of document.querySelectorAll('header, #match > :not(#battleOverlay)')) el.inert = open;
  }
  function showOverlay() {
    const champion = won && tour && bout.round === 4;
    overlay(true);
    get('battleOverlay').querySelector('.placard').scrollTop = 0;
    get('trophy').hidden = paused || (!champion && !(won && bout.partner));
    if (!get('trophy').hidden) drawTrophy();
    get('overline').textContent = places[bout.round].toUpperCase() + (paused ? '' : '  ·  1 / 2 / 3');
    get('oTitle').textContent =
      champion && !paused && [4, 6].includes(selected.id)
        ? tr('Champion!', '¡Campeona!')
        : t(paused ? 'paused' : won ? (champion ? 'champ' : 'win') : 'lost');
    get('oText').textContent = paused
      ? t('pausedText')
      : won
        ? selected.name + ' ' + t(champion ? 'champion' : 'youWin')
        : t('lostText');
    if (!paused && won && bout.partner) {
      get('oText').textContent =
        selected.name + ' & ' + partner.name + ' ' + t(champion ? 'teamChamp' : 'teamWins');
      if (champion) get('oTitle').textContent = t('champPlural');
    }
    get('scoreline').hidden = paused;
    get('scoreline').textContent =
      (won ? '★'.repeat(stars()) + '  ·  ' : '') +
      bout.stats.points +
      ' ' +
      t('points') +
      '  ·  ' +
      bout.stats.hits +
      ' ' +
      t('hits');
    get('oAction').textContent = t(
      paused ? 'resume' : !won ? 'retry' : !tour ? 'replay' : champion ? 'again' : 'next',
    );
    get('oQuit').textContent = t('back');
    resultsPanel();
    get('oAction').focus({ preventScroll: true });
  }
  function togglePause() {
    if (!active || bout.mode === 'end') return;
    clearInputs();
    paused = !paused;
    audio.scene(
      paused ? 'pause' : bout.mode === 'pin' ? 'pin' : bout.mode === 'intro' ? 'intro' : 'fight',
      bout.round,
    );
    if (paused) showOverlay();
    else {
      overlay(false);
      get('pause').focus({ preventScroll: true });
      previous = 0;
    }
  }
  get('pause').onclick = togglePause;
  get('oQuit').onclick = showHome;
  get('oAction').onclick = () => {
    if (paused) togglePause();
    else launch(won && tour ? (bout.round + 1) % 5 : bout.round);
  };
  get('continueTour').onclick = () => {
    if (!checkpoint) return;
    const cp = checkpoint;
    selected = masks.find((m) => m.id === cp.mask);
    level = cp.level;
    format = cp.format;
    partner = otherMask(selected.id, cp.partner);
    tour = true;
    launch(cp.round);
  };
  get('start').onclick = startTour;
  ring.onclick = () => {
    if (!paused && bout.mode === 'intro') bout.intro = 0;
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && active && !paused && bout.mode !== 'end') togglePause();
  });
  window.addEventListener('blur', () => {
    clearInputs();
    if (active && !paused && bout.mode !== 'end') togglePause();
  });
  function press(id, key) {
    if (!active || paused || bout.mode === 'end') return;
    if (bout.mode === 'intro') {
      bout.intro = 0;
      bout.update(0);
    }
    inputs.set(id, key);
    buttons[key].classList.add('pressed');
    if (['strike', 'throw', 'dive'].includes(key) || (key === 'tag' && bout.partner)) bout.action(key);
  }
  function release(id) {
    const k = inputs.get(id);
    inputs.delete(id);
    if (k && ![...inputs.values()].includes(k)) buttons[k].classList.remove('pressed');
  }
  document.querySelectorAll('[data-key]').forEach((b) => {
    const k = b.dataset.key;
    buttons[k] = b;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      press(e.pointerId, k);
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
      b.addEventListener(ev, (e) => release(e.pointerId));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    b.addEventListener('click', (e) => {
      if (e.detail === 0) {
        press('access', k);
        release('access');
      }
    });
  });
  const keys = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    KeyA: 'left',
    KeyD: 'right',
    KeyZ: 'guard',
    KeyX: 'strike',
    KeyC: 'throw',
    KeyV: 'dive',
    KeyB: 'tag',
  };
  window.addEventListener('keydown', (e) => {
    if (!active || get('rules').open) return;
    if (e.code === 'Escape' && !e.repeat) {
      togglePause();
      return;
    }
    if (keys[e.code] && !paused && bout.mode !== 'end') {
      e.preventDefault();
      if (!e.repeat) press(e.code, keys[e.code]);
    }
  });
  window.addEventListener('keyup', (e) => release(e.code));
  const beat = get('beat'),
    warn = get('warning');
  function pinAction() {
    if (bout?.pin && !paused) bout.action(bout.pin.def === bout.hero ? 'strike' : 'throw');
  }
  beat.onpointerdown = (e) => {
    e.preventDefault();
    pinAction();
  };
  beat.onclick = (e) => {
    if (e.detail === 0) pinAction();
  };
  function live(pinned) {
    const p = bout.pin;
    get('versusSplash').hidden = bout.mode !== 'intro';
    beat.hidden = !p;
    if (p) {
      const window = bout.pinWindow;
      const title = pinned
        ? bout.escapes < 2
          ? t('kick') + ' ' + p.taps + '/' + p.needed
          : t('escapesUsed')
        : p.perfect
          ? tr('Perfect!', '¡Perfecto!')
          : p.tried === p.count
            ? tr('Next beat…', 'Otro intento…')
            : tr('Tap on gold!', '¡Toca en dorado!');
      const message = (p.count ? countWords[lang][p.count] + ' · ' : '') + title;
      if (beat.firstElementChild.textContent !== message) beat.firstElementChild.textContent = message;
      beat.classList.toggle('perfect', !!p.perfect || window.inside);
      const track = beat.lastElementChild;
      track.firstElementChild.style.left = window.lo * 100 + '%';
      track.firstElementChild.style.width = (window.hi - window.lo) * 100 + '%';
      track.lastElementChild.style.left = window.phase * 100 + '%';
    }
    const w = bout.wind;
    warn.hidden = !w;
    if (w) {
      const kind = t({ strike: 'warnStrike', throw: 'warnThrow', dive: 'warnDive', charge: 'rush' }[w.kind]);
      text('warning', kind + '  ·  ' + (w.kind === 'throw' ? tr('Back away', 'Aléjate') : t('guard')));
      warn.style.setProperty('--count', (w.t / w.total) * 100 + '%');
    }
    const heat = bout.fever ? (bout.feverUntil - bout.time) * 12.5 : bout.heat;
    get('heat').style.width = Math.round(heat) + '%';
    get('match').classList.toggle('fever', bout.fever);
    text(
      'heatName',
      bout.fever ? '×2  ' + Math.ceil(bout.feverUntil - bout.time) + 's' : tr('Crowd', 'Afición'),
    );
  }
  function coach(pinned, isDown, teamReady) {
    const h = bout.hero,
      r = bout.rival,
      p = bout.pin;
    if (bout.mode === 'end') return won ? t('win') : t('lost');
    if (bout.mode === 'intro')
      return daily
        ? '★ ' + goalText(daily.goal)
        : boost
          ? {
              spark: '+35 ' + t('dive'),
              iron: tr('Iron · −22% damage', 'Hierro · −22% daño'),
              fans: tr('Fans · +6 crowd per hit', 'Afición · +6 por golpe'),
            }[boost]
          : tr('Tap the ring to skip the entrance', 'Toca el ring para saltar la entrada');
    if (pinned)
      return bout.rescue?.hero
        ? t('saveTip')
        : bout.escapes < 2
          ? tr('Tap Kick out fast or hit gold once!', '¡Pulsa Escapar rápido o acierta en dorado!')
          : t('escapesUsed');
    if (p) {
      if (!p.willEscape && bout.rescue?.rival)
        return tr('Their partner still has one save!', '¡A su pareja le queda un rescate!');
      if (p.perfect)
        return p.willEscape
          ? tr('Good timing! Wear them down further.', '¡Bien! Agota un poco más al rival.')
          : tr('Perfect cover!', '¡Cobertura perfecta!');
      return p.def.hp > 39
        ? tr('Too strong to pin. Gold earns points!', 'Tiene mucha vida. ¡Dorado da puntos!')
        : p.willEscape
          ? tr('Tap Pin on gold to win the count.', 'Toca Cubrir en dorado para ganar.')
          : t('pinTip');
    }
    if (bout.mode === 'exchange')
      return bout.exchange.kind === 'save'
        ? bout.exchange.side === 'rival'
          ? tr('Rival save used. Pin again!', 'Rescate rival usado. ¡Cubre de nuevo!')
          : t('rescue')
        : t('relay');
    if (isDown)
      return r.hp <= 19
        ? tr('Pin now for the three-count!', '¡Cubre para la cuenta de tres!')
        : r.hp <= 39
          ? tr('Try a perfect pin!', '¡Intenta una cuenta perfecta!')
          : tr('Keep attacking when they get up.', 'Ataca cuando se levante.');
    if (h.state === 'down') return t('youDown');
    if (bout.auto) return tr('Closing in…', 'Acercándote…');
    if (bout.wind)
      return bout.wind.kind === 'throw'
        ? tr('Step away or interrupt with Throw!', '¡Retrocede o interrumpe con Lanzar!')
        : tr('Time Guard for a reversal!', '¡Cúbrete a tiempo para contraatacar!');
    if (bout.streak >= 2 && bout.time < bout.chainUntil)
      return tr('Throw now for a Hurricane!', '¡Lanza ahora para un Huracán!');
    if (tipUntil > bout.time && tipKey !== 'down' && tipKey !== 'youDown') return t(tipKey);
    if (bout.energy >= 100) return t(teamReady ? 'duoTip' : 'ready');
    if (daily && !VolcanCareer.goalDone(daily.goal, bout.stats)) return '★ ' + goalText(daily.goal);
    if (bout.springReady()) return tr('Tap Dive for a rebound!', '¡Toca Vuelo para un resorte!');
    return Math.abs(h.x - r.x) > 118
      ? level === 'family'
        ? tr('Tap Chop to move in and attack.', 'Toca Tajo para acercarte y atacar.')
        : t('defaultTip')
      : t('chain');
  }
  function setHUD() {
    const h = bout.hero,
      r = bout.rival,
      p = bout.pin,
      pinned = p && p.def === h;
    const isDown = r.state === 'down' && bout.mode === 'fight';
    const team = !!bout.partner;
    const rescueNow = team && pinned && bout.rescue.hero;
    const tagWait = team ? Math.max(0, Math.ceil(bout.nextTag.hero - bout.time)) : 0;
    const teamReady = team && bout.canExchange('hero');
    live(pinned);
    const tip = coach(pinned, isDown, teamReady);

    const canSpring = bout.springReady() && bout.energy < 100;
    const chain = bout.time < bout.chainUntil ? bout.streak : 0;
    const stamp = [
      !!p,
      h.hp,
      r.hp,
      bout.energy,
      isDown,
      !!pinned,
      canSpring,
      chain,
      bout.stats.points,
      tip,
      lang,
      h.id,
      r.id,
      tagWait,
      teamReady,
      team ? Math.ceil(bout.partner.hp) : 0,
      team ? Math.ceil(bout.opponentPartner.hp) : 0,
      team && bout.rescue.hero,
      team && bout.rescue.rival,
    ].join('|');
    if (uiStamp === stamp) return;
    uiStamp = stamp;
    setImage('face', maskOf(h.id).img);
    setImage('foe', maskOf(r.id).img);
    text('you', t('you') + ' ' + Math.ceil(h.hp));
    text('cpu', 'CPU ' + Math.ceil(r.hp));
    get('yourName').textContent = nameOf(h.id);
    get('rival').textContent = nameOf(r.id);
    if (team) {
      get('benchTitle').textContent = t('reserve') + (bout.rescue.hero ? '' : ' · ' + t('usedSave'));
      get('cpuBenchTitle').textContent = t('cpuReserve') + (bout.rescue.rival ? '' : ' · ' + t('usedSave'));
      get('benchName').textContent = nameOf(bout.partner.id);
      get('cpuBenchName').textContent = nameOf(bout.opponentPartner.id);
      get('benchHp').style.width = bout.partner.hp + '%';
      get('cpuBenchHp').style.width = bout.opponentPartner.hp + '%';
      const button = buttons.tag,
        label = rescueNow
          ? t('saveButton')
          : pinned
            ? t('usedSave')
            : tagWait
              ? t('tagButton') + ' · ' + tagWait
              : t(bout.energy >= 100 ? 'duoButton' : 'tagButton');
      button.querySelector('b').textContent = label;
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-disabled', String(!teamReady && !rescueNow));
      button.classList.toggle('ready', !!rescueNow || (teamReady && bout.energy >= 100));
    }
    get('points').textContent = t('points') + '  ' + bout.stats.points;
    get('comboInfo').textContent =
      chain > 0
        ? '×' + chain + '  ' + t('hits')
        : team && bout.energy >= 100
          ? moveName(bout.pair.name)
          : moveName(maskOf(h.id).finisher);
    get('php').style.width = h.hp + '%';
    get('ehp').classList.toggle('within', r.hp <= 39);
    get('ehp').style.width = r.hp + '%';
    get('charge').style.width = bout.energy + '%';
    get('tip').textContent = tip;
    for (const k of ['guard', 'strike', 'throw', 'dive']) {
      const label =
        k === 'throw' && (isDown || (p && !pinned))
          ? tr('Pin', 'Cubrir')
          : t(k === 'strike' && pinned ? 'kick' : k === 'dive' && canSpring ? 'rope' : k);
      buttons[k].querySelector('b').textContent = label;
      buttons[k].setAttribute('aria-label', label);
    }
    buttons.dive.classList.toggle('ready', bout.energy >= 100 || canSpring);
    buttons.throw.classList.toggle('ready', !!(isDown || (p && !pinned)));
    buttons.strike.classList.toggle('ready', !!pinned);
  }
  function drawTeamActor(actor, time) {
    const { fighter, x, y, face, pose, phase, teamRole } = actor;
    const scale = fighter.id === 3 || fighter.id === 7 ? 1.49 : fighter.id === 4 ? 1.26 : 1.36;
    window.drawLuchador(ctx, {
      id: fighter.id,
      x,
      y,
      face,
      scale: pose === 'apron' ? scale * 0.82 : scale,
      pose,
      phase,
      time,
      teamRole,
    });
  }
  let cameraZoom = 1,
    cameraX = 400,
    cameraTime = 0;
  let backingScale = 1;
  function resizeRing() {
    const cssWidth = ring.getBoundingClientRect().width;
    if (!cssWidth) return;
    backingScale = Math.max(1, Math.min(2, Math.ceil((cssWidth * (window.devicePixelRatio || 1)) / 80) / 10));
    const width = Math.round(800 * backingScale),
      height = Math.round(440 * backingScale);
    if (ring.width !== width || ring.height !== height) {
      ring.width = width;
      ring.height = height;
    }
  }
  if (window.ResizeObserver)
    new ResizeObserver(() => {
      resizeRing();
      if (active) draw();
    }).observe(ring);
  else
    window.addEventListener('resize', () => {
      resizeRing();
      if (active) draw();
    });
  function frameRing(h, r) {
    const dt = Math.max(0, Math.min(0.09, bout.time - cameraTime));
    cameraTime = bout.time;
    const spacing = Math.abs(h.x - r.x);
    const tight = bout.mode === 'fight' || bout.mode === 'pin' || bout.mode === 'end';
    const desired = tight ? Math.min(1.3, 800 / (spacing + 255)) : 1;
    const zoomGoal = Math.max(1, desired);
    const ease = 1 - Math.exp(-dt * (bout.exchange ? 9 : 4));
    cameraZoom += (zoomGoal - cameraZoom) * ease;
    const half = 400 / cameraZoom;
    const center = Math.max(half, Math.min(800 - half, (h.x + r.x) / 2));
    cameraX += (center - cameraX) * ease;
    cameraX = Math.max(half, Math.min(800 - half, cameraX));
    if (reduced) return;
    ctx.translate(400, 288);
    ctx.scale(cameraZoom, cameraZoom);
    ctx.translate(-cameraX, -288);
  }
  function draw() {
    const h = bout.hero,
      r = bout.rival,
      time = bout.time,
      aspect = { time, round: bout.round, motion: !reduced };
    ctx.save();
    ctx.setTransform(backingScale, 0, 0, backingScale, 0, 0);
    ctx.save();
    frameRing(h, r);
    if (shake > 0.2) ctx.translate(Math.sin(time * 97) * shake, Math.cos(time * 103) * shake * 0.55);
    window.drawArena(ctx, aspect);
    official.draw(ctx, bout, finishSeconds, !reduced);
    const motion = bout.partner ? bout.choreography() : null;
    if (bout.partner) {
      for (const [side, bench, x, face] of [
        ['hero', bout.partner, 76, 1],
        ['rival', bout.opponentPartner, 724, -1],
      ]) {
        window.drawTagEffects(ctx, {
          kind: 'corner',
          x: side === 'hero' ? 65 : 735,
          y: 295,
          time,
          side,
          reduced,
        });
        if (bout.exchange?.side !== side) {
          // A corner leaves the close shot before its wrestler is clipped at the edge.
          const edge = 400 / cameraZoom - Math.abs(x - cameraX);
          ctx.save();
          ctx.globalAlpha *= reduced ? 1 : Math.max(0, Math.min(1, (edge - 8) / 32));
          drawTeamActor({ fighter: bench, x, y: 303, face, pose: 'apron', phase: (time * 0.52) % 1 }, time);
          ctx.restore();
        }
      }
    }
    for (const g of ghosts) {
      ctx.save();
      ctx.globalAlpha = g.life * 0.6;
      window.drawLuchador(ctx, g);
      ctx.restore();
    }
    for (const f of [r, h]) {
      if (bout.exchange?.out === f) continue;
      ctx.fillStyle = '#192d3540';
      ctx.beginPath();
      ctx.ellipse(f.x, 352, Math.max(17, 40 - f.height * 0.19), 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    let fighters = bout.pin ? [bout.pin.def, bout.pin.atk] : [r, h];
    if (bout.mode === 'end' && finishSeconds < 0.75) fighters = won ? [r, h] : [h, r];
    if (bout.toss) fighters = [bout.toss.atk, bout.toss.def];
    fighters.forEach((f) => {
      if (bout.exchange?.out === f) return;
      const holdCover = f.state === 'win' && bout.mode === 'end' && finishSeconds < 0.75;
      const pose = holdCover ? 'pin' : f === h && f.state === 'dive' && f.id === 7 ? 'charge' : f.state,
        scale = f.id === 3 || f.id === 7 ? 1.49 : f.id === 4 ? 1.26 : 1.36;
      const phase = f.duration
        ? Math.min(1, f.elapsed / f.duration)
        : f.state === 'walk'
          ? (f.steps * 3) % 1
          : 0;
      if (!reduced && f === h && ['spring', 'dive'].includes(pose) && time > ghostTime) {
        ghosts.push({
          id: f.id,
          x: f.x,
          y: 350 - f.height,
          face: f.face,
          scale,
          pose,
          phase,
          time,
          life: 0.22,
        });
        ghostTime = time + 0.08;
      }
      ctx.save();
      ctx.translate(f.x, 350 - f.height);
      if (f.angle) {
        ctx.translate(0, -55);
        ctx.rotate(f.angle);
        ctx.translate(0, 55);
      }
      window.drawLuchador(ctx, { x: 0, y: 0, scale, face: f.face, id: f.id, pose, phase, time });
      ctx.restore();
    });
    if (motion) {
      motion.actors.forEach((a) => drawTeamActor(a, time));
      if (motion.progress >= 0 && motion.progress <= 1)
        window.drawTagEffects(ctx, {
          kind: motion.effect,
          x: motion.x,
          y: motion.y,
          side: bout.exchange.side,
          progress: motion.progress,
          time,
          reduced,
        });
    }
    window.drawForeRopes(ctx, aspect);
    for (const p of particles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 5);
      ctx.globalAlpha = Math.min(1, p.life * 5);
      ctx.fillStyle = p.col;
      ctx.fillRect(-3, -1.7, 7, 3.5);
      ctx.restore();
    }
    if (bout.mode === 'fight' && !bout.toss) {
      // Stable team marker follows the active mask even after a side swap.
      ctx.fillStyle = '#48ffd1';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#073332';
      ctx.beginPath();
      ctx.moveTo(h.x, 356);
      ctx.lineTo(h.x - 11, 368);
      ctx.lineTo(h.x + 11, 368);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    for (const b of bursts) {
      const age = 0.56 - b.life;
      ctx.save();
      ctx.translate(b.x, b.y - (reduced ? 0 : age * 57));
      ctx.globalAlpha = Math.min(1, b.life * 6);
      if (!reduced) {
        ctx.rotate(b.good ? 0.085 : -0.085);
        const scale = 1 + 0.2 * Math.sin(Math.min(1, age * 6) * Math.PI);
        ctx.scale(scale, scale);
      }
      ctx.strokeStyle = '#1a2428';
      ctx.lineWidth = 6;
      ctx.fillStyle = b.good ? '#ffdf7b' : '#ff9b81';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.font = '27px Anton, sans-serif';
      ctx.strokeText('−' + b.value, 0, 0);
      ctx.fillText('−' + b.value, 0, 0);
      ctx.restore();
    }
    ctx.restore();
    if (won && bout.mode === 'end' && !reduced) {
      for (let n = 0; n < 94; n++) {
        const x = ((n * 113) % 810) + Math.sin(finishSeconds * 6 + n) * 17,
          y = finishSeconds * (400 + (n % 9) * 26) - ((n * 71) % 360);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(n + finishSeconds * 4);
        ctx.fillStyle = ['#ffe494', '#ef4c2c', '#41ebc6', '#ed80c6'][n % 4];
        ctx.fillRect(-4, -2, 10, 5);
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function frame(now) {
    if (!active) return;
    const elapsed = previous ? Math.min(0.075, (now - previous) / 1000) : 0;
    previous = now;
    if (!paused && bout.mode !== 'end') {
      buffer += elapsed;
      const held = {};
      for (const i of inputs.values()) held[i] = true;
      while (buffer >= 1 / 60) {
        bout.update(1 / 60, held);
        buffer -= 1 / 60;
      }
      for (const burst of bursts) burst.life -= elapsed;
      bursts = bursts.filter((b) => b.life > 0);
      for (const g of ghosts) g.life -= elapsed;
      ghosts = ghosts.filter((g) => g.life > 0);
      for (const p of particles) {
        p.life -= elapsed;
        p.x += p.vx * elapsed;
        p.y += p.vy * elapsed;
        p.vy += 145 * elapsed;
      }
      particles = particles.filter((p) => p.life > 0);
      shake *= Math.exp(-elapsed * 13);
      if (bout.time > announceUntil && get('announce').textContent) get('announce').textContent = '';
      setHUD();
      draw();
    } else if (!paused && bout.mode === 'end') {
      finishSeconds += elapsed;
      draw();
      if (finishSeconds >= 1.28) {
        if (awaitingResult) {
          awaitingResult = false;
          get('announce').textContent = '';
          showOverlay();
        }
        return;
      }
    }
    raf = requestAnimationFrame(frame);
  }
  function drawTrophy() {
    const canvas = get('trophy'),
      c = canvas.getContext('2d');
    canvas.width = 240;
    canvas.height = bout.partner ? 94 : 76;
    if (bout.partner) {
      for (const [i, f] of [bout.hero, bout.partner].entries()) {
        window.drawLuchador(c, {
          id: f.id,
          x: i ? 167 : 73,
          y: 103,
          scale: 0.7,
          face: i ? -1 : 1,
          teamRole: i,
          pose: 'celebrate',
          phase: 0.5,
          time: 2,
        });
      }
      if (tour && bout.round === 4)
        window.drawVictoryBelt(c, { x: 120, y: 62, scale: 0.56, time: 0, reduced: true });
    } else window.drawVictoryBelt(c, { x: 120, y: 38, scale: 1.22, time: 0, reduced: true });
  }
  window.prepareLuchadores([selected.id, 1, partner.id, 2]);
  window.addEventListener('volcan-art-ready', () => {
    if (active && paused) draw();
  });
  labels();
})();
