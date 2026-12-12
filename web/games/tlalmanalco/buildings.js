import * as T from 'three';

// Local +Z faces the street. All dimensions in metres.
const PI = Math.PI;
const ivory = 0xffedc3, ochre = 0xe1ac6e, stone = 0xb78669, ash = 0x956f5c;
const wine = 0xa13f34, chili = 0xd65938, wood = 0x82452c, oak = 0xad6138;
const dark = 0x532f29, iron = 0x323043, glass = 0x39606a, gold = 0xffbb43;
const petals = [0xf3316e, 0xffb512, 0xff6352, 0xffeab7];
const leaves = [0x548537, 0x89ae42, 0x327448];
const cube = new T.BoxGeometry();
const gem = new T.IcosahedronGeometry(1, 0);
const materials = new Map();

function part(parent, geo, color, x, y, z) {
  if (!materials.has(color)) materials.set(color, new T.MeshLambertMaterial({color, flatShading: true}));
  const piece = new T.Mesh(geo, materials.get(color));
  piece.position.set(x, y, z);
  parent.add(piece);
  return piece;
}
function group(parent, x, y, z, yaw = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  return g;
}
function box(g, c, x, y, z, w, h, d) {
  const piece = part(g, cube, c, x, y, z);
  piece.scale.set(w, h, d);
  return piece;
}
function round(g, c, x, y, z, upper, lower, h, sides = 8, open = false) {
  return part(g, new T.CylinderGeometry(upper, lower, h, sides, 1, open), c, x, y, z);
}
function disk(g, c, x, y, z, r, d, sides = 16) {
  return round(g, c, x, y, z, r, r, d, sides).rotateX(PI / 2);
}
function fruit(g, c, x, y, z, r, h=r, d=r) {
  const piece = part(g, gem, c, x, y, z);
  piece.scale.set(r, h, d);
  return piece;
}
function slab(g, c, x, y, z, points, depth) {
  const shape = new T.Shape(points.map(([a,b]) => new T.Vector2(a,b)));
  const geo = new T.ExtrudeGeometry(shape, {depth, bevelEnabled: false});
  return part(g, geo, c, x, y, z - depth / 2);
}
function arc(radius, n = 12, a = 0, b = PI) {
  return Array.from({length: n + 1}, (_,i) => {
    const t = a + (b-a) * i/n;
    return [radius * Math.cos(t), radius * Math.sin(t)];
  });
}
function arch(g, c, x, y, z, r, band, depth, n = 12) {
  return slab(g,c,x,y,z,[...arc(r+band,n), ...arc(r,n).reverse()],depth);
}
function door(g, x, y, z, r, h, grand = false) {
  const gate = group(g,x,y,z);
  slab(gate,dark,0,h,0,[[-r,-h],[r,-h],...arc(r)],.07);
  slab(gate,wood,0,h,.04,[[-.94*r,-h],[.94*r,-h],...arc(.94*r)],.05);
  const count = grand ? 10 : 6;
  const step = r*1.86/count;
  for (let i=0;i<count;i++) {
    const px = (i+.5-count/2) * step;
    const ph = h + Math.sqrt(.93*.93*r*r-px*px) - .04;
    box(gate, i%2 ? oak : 0x9a5536, px,ph/2,.076,step-.013,ph,.034);
  }
  box(gate,dark,0,(h+r)/2-.03,.10,.035,h+r-.06,.03);
  const frame = grand ? stone : ivory;
  const trim = grand ? .22 : .13;
  arch(gate,frame,0,h,.075,r,trim,.24);
  for (const sign of [-1,1]) {
    const fx = sign*(r+trim/2);
    box(gate,frame,fx,h/2,.08,trim,h,.24);
    box(gate,grand ? ochre : ivory,fx,h,.09,trim+.11,.11,.3);
    box(gate,grand ? ash : dark,fx,.14,.09,trim+.06,.28,.26);
    for (const level of [.21,.81]) {
      box(gate,dark,.48*r*sign,h*level,.117,r*.86,.075,.05);
      if (grand) for (const u of [.14,.81]) {
        disk(gate,ochre,sign*u*r,h*level,.151,.025,.025,6);
      }
    }
    disk(gate,iron,sign*.19*r,.5*h,.14,.088,.056,8);
    fruit(gate,gold,sign*.19*r,h*.5,.19,.06);
  }
  box(gate,ivory,0,h+r+trim*.44,.11,trim*1.45,trim*1.58,.245);
  box(gate,ash,0,.055,.17,r*2+2*trim,.11,.43);
}

function windowFrame(g,x,y,z,w,h,style=0) {
  const win = group(g,x,y,z);
  box(win,ivory,0,0,.021,w+.23,h+.21,.11);
  box(win,dark,0,0,.076,w,h,.065);
  box(win,glass,0,0,.113,w-.1,h-.11,.028);
  box(win,0x77aaa5,-w*.218,.21*h,.13,w*.38,.39*h,.015);
  box(win,wood,0,0,.14,.06,h,.04);
  box(win,wood,0,.022,.14,w,.056,.04);
  box(win,ochre,0,-h*.5-.05,.111,w+.31,.115,.26);
  if (style === 1) {
    for (const side of [-1,1]) {
      const edge = side*(w/2+.21);
      box(win,0x277878,edge,0,.09,.31,h*.98,.08);
      for (const s of [-1,1]) box(win,0x245a5d,edge,s*h*.335,.14,.32,.078,.046);
    }
  } else if (style === 2) {
    for (let i=-2;i<=2;i++) box(win,iron,i*w*.19,0,.19,.031,h+.08,.033);
    for (const s of [-1,1]) box(win,iron,0,s*h*.32,.19,w+.11,.035,.045);
  }
}
function flowers(g, x, y, z, color) {
  box(g,0xc14f2f,x,y,z,1.11,.21,.31);
  box(g,0xe87d4c,x,y+.102,z,1.17,.07,.35);
  for (let i=0;i<6;i++) {
    const px = x+(i-2.5)*.174, py = y+.21+(i%2)*.04;
    fruit(g,leaves[i%3],px,py,z,.195,.155,.148);
    fruit(g,petals[(i+color)%4],px,py+.106,z+.065,.106);
    if (i%2) fruit(g,petals[color%4],px-.053,py+.057,z+.132,.085);
  }
}
function roof(g, y, variant) {
  const row = [0xb7472b,0xc45130,0xe7683e,0xca502f];
  const rise = .93, run = 3.2, a = Math.atan2(rise,run), length = Math.hypot(run,rise);
  for (const side of [-1,1]) {
    const wing = group(g,0,y+rise/2,side*run/2);
    wing.rotation.x = a*side;
    box(wing,wood,0,-.09,0,7.71,.19,length);
    box(wing,row[variant%4],0,.028,0,7.89,.132,length+.06);
    for (let i=-15;i<=15;i++) {
      round(wing,row[(i+15+variant)%4],i*.255,.085,0,.082,.082,length+.09,6,true).rotateX(PI/2);
    }
    box(g,dark,0,y-.19,side*2.98,7.61,.13,.2);
    for(let i=-6;i<=6;i++) box(g,oak,i*.56,y-.235,side*3.054,.119,.144,.36);
  }
  round(g,0xe96c3a,0,y+rise+.065,0,.136,.136,7.92,8).rotateZ(PI/2);
}

export function casa(color, variant=0) {
  const g = new T.Group();
  const tall = variant % 2, top = tall ? 5.85 : 3.31;
  const trim = [wine,0x245775,0x27847c,0xb34345,0x764360,0xc15132][variant%6];
  box(g,color,0,top/2,0,7.42,top,5.76);
  box(g,trim,0,.276,0,7.5,.55,5.84);
  box(g,ochre,0,.577,0,7.48,.07,5.82);
  for (const side of [-1,1]) {
    const end = group(g,side*3.71,0,0,side*PI/2);
    slab(end,color,0,top-.012,0,[[-2.88,0],[2.88,0],[0,.833]],.076);
    for (const s of [-1,1]) {
      box(end,ivory,2.762*s,top/2,0,.26,top,.13);
      windowFrame(end,1.37*s,1.71,0,1.03,1.19,2);
      if(tall) windowFrame(end,1.37*s,4.21,0,1,1.32,0);
    }
    disk(end,ivory,0,top+.18,.056,.274,.102);
    disk(end,glass,0,top+.18,.112,.18,.042);
  }
  door(g,0,0,2.889,.667,1.78);
  for (const sign of [-1,1]) {
    const x = sign*2.184;
    windowFrame(g,x,1.71,2.88,1.205,1.36,1+(variant%3===0 ? 1 : 0));
    flowers(g,x,.956,3.116,variant+(sign>0 ? 1 : 0));
    const lx = sign*1.12;
    box(g,iron,lx,2.28,3.018,.075,.084,.335);
    box(g,0xffcd69,lx,2.095,3.158,.181,.29,.181);
    round(g,iron,lx,2.26,3.158,.04,.209,.153,4).rotateY(PI/4);
    box(g,iron,lx,1.92,3.158,.235,.078,.235);
    box(g,ivory,sign*3.548,top/2,2.882,.261,top,.134);
  }
  // The back lane also gets its own entrance and windows.
  const back = group(g,0,0,-2.882,PI);
  box(back,ivory,-1,.99,.027,1.32,2.02,.101);
  box(back,wood,-1,.944,.084,1.104,1.885,.057);
  disk(back,gold,-.61,.91,.142,.049,.097,8);
  windowFrame(back,1.6,1.65,0,1.3,1.2,2);
  if(tall) {
    box(g,ivory,0,2.894,0,7.55,.162,5.91);
    box(g,trim,0,3.016,0,7.53,.093,5.93);
    for(let i=-1;i<=1;i++) {
      const x = i*2.243;
      windowFrame(back,x,4.28,0,1.1,1.27);
      windowFrame(g,x,4.183,2.883,1.12,1.786,1);
      box(g,ash,x,3.15,3.15,1.846,.15,.629);
      box(g,ivory,x,3.24,3.157,1.89,.086,.677);
      box(g,iron,x,4.023,3.483,1.846,.061,.071);
      box(g,iron,x,3.465,3.483,1.846,.043,.069);
      for(let j=-5;j<=5;j++) box(g,iron,x+j*.18,3.64,3.483,.035,.761,.044);
      for(const sign of [-1,1]) box(g,iron,x+sign*.9,4.02,3.182,.05,.067,.625);
      if (i === 0) flowers(g,x,3.876,3.596,variant+1);
    }
  } else {
    const plaque = group(g,0,2.815,2.982);
    const motif = variant % 3;
    disk(plaque,ivory,0,0,0,.255,.075,8);
    disk(plaque,trim,0,0,.052,.208,.065,8);
    for(let i=0;i<6;i++) fruit(plaque,petals[motif],.11*Math.cos(i*PI/3),.11*Math.sin(i*PI/3),.098,.065);
    disk(plaque,gold,0,0,.114,.076,.036,8);
  }
  roof(g,top,variant);
  return g;
}

function cross(g,x,y,z,s) {
  box(g,dark,x,y+s*.5,z,s*.114,s,s*.114);
  box(g,dark,x,y+s*.688,z,s*.675,s*.113,s*.113);
  disk(g,gold,x,y+s*.688,z+s*.071,s*.096,s*.04,8);
}

function tower(g) {
  const base = group(g,-5.438,0,2.08);
  box(base,0xac7c64,0,3.108,0,2.697,6.216,2.685);
  for (const s of [-1,1]) {
    box(base,0xc19a78,s*1.185,3.05,1.35,.317,6.1,.182);
    box(base,0xc19a78,s*1.376,3,0,.121,6,2.72);
  }
  for (const h of [1.475,4.385]) {
    slab(base,iron,0,h,1.36,[[-.191,-.736],[.191,-.736],...arc(.191,6)],.124);
    arch(base,stone,0,h,1.414,.193,.112,.12,6);
    box(base,ochre,0,h-.718,1.426,.561,.161,.168);
  }
  box(base,ash,0,5.736,0,2.876,.196,2.876);
  box(base,ivory,0,5.915,0,3.057,.177,3.057);
  box(base,wine,0,6.125,0,2.922,.265,2.922);
  // Open-sided belfry. A flared brass bell hangs inside the four red arches.
  for (const s of [-1,1]) for(const t of [-1,1]) {
    const x=s*.955,z=t*.955;
    box(base,wine,x,7.363,z,.556,2.241,.556);
    box(base,chili,x*1.137,7.368,z*1.137,.377,2.108,.377);
    box(base,ivory,x,6.57,z,.65,.128,.65);
    box(base,ochre,x,7.862,z,.73,.152,.73);
    box(base,ivory,x,7.98,z,.76,.102,.76);
  }
  for(let i=0;i<4;i++){
    const face = group(base,0,0,0,i*PI/2);
    slab(face,wine,0,7.812,1.03,[[-1.241,.96],[1.241,.96],[1.241,0],...arc(.686),[-1.241,0]],.452);
    arch(face,ivory,0,7.813,1.268,.688,.125,.113);
    box(face,ochre,0,8.534,1.292,.224,.241,.131);
  }
  box(base,wine,0,8.684,0,2.65,.228,2.65);
  box(base,ivory,0,8.842,0,2.85,.169,2.85);
  box(base,0xd36847,0,8.976,0,2.697,.135,2.697);
  box(base,dark,0,8.052,0,2.039,.218,.262);
  round(base,iron,0,7.811,0,.074,.074,.426);
  round(base,0xd29332,0,7.406,0,.288,.425,.64,14);
  round(base,gold,0,7.059,0,.43,.557,.16,14);
  round(base,0xab5723,0,6.96,0,.564,.545,.053,14);
  fruit(base,0x8f491e,0,6.873,0,.106,.148,.106);
  for (const s of [-1,1]) for(const t of [-1,1]){
    round(base,ivory,s*1.128,9.142,t*1.128,.117,.157,.296);
    fruit(base,ochre,s*1.128,9.359,t*1.128,.146,.187,.146);
  }
  round(base,wine,0,9.166,0,.995,1.14,.255,12);
  round(base,chili,0,9.472,0,.711,1,.372,12);
  round(base,wine,0,9.789,0,.195,.721,.275,12);
  round(base,ivory,0,9.967,0,.142,.273,.186,8);
  cross(base,0,10.041,0,1.032);
}

function clock(g,x,y,z) {
  const c = group(g,x,y,z);
  disk(c,ash,0,0,.044,.779,.272,20);
  disk(c,ochre,0,0,.156,.698,.173,20);
  disk(c,ivory,0,0,.212,.631,.124,24);
  for (let i = 0; i<12; i++) {
    const a = i*PI/6;
    box(c,iron,.52*Math.sin(a),.52*Math.cos(a),.289,.046,i%3 ? .097 : .16,.036).rotateZ(-a);
  }
  box(c,dark,-.114,.1,.318,.055,.343,.046).rotateZ(.863);
  box(c,dark,.171,.117,.321,.054,.463,.046).rotateZ(-.961);
  disk(c,wine,0,0,.361,.076,.069,8);
}

function arcade(g) {
  const a = group(g,3.531,0,0);
  const width = 1.327, rad = .537;
  box(a,0x9d7661,0,.094,.145,6.985,.189,7.355);
  box(a,0xc8a57c,0,.234,.054,6.908,.113,7.27);
  box(a,stone,0,2.026,-2.956,6.858,3.913,.42);
  box(a,0xbe8a62,0,1.821,-.762,6.882,3.538,4.235);
  box(a,ash,0,3.648,-.717,6.913,.173,4.34);
  // Shaded sanctuary behind the open arcade.
  for (let i = -2; i<=2; i++) {
    const x = i*width;
    slab(a,dark,x,1.95,1.385,[[-.396,-1.646],[.396,-1.646],...arc(.396,8)],.115);
    arch(a,ochre,x,1.95,1.423,.402,.112,.152,8);
    slab(a,0xcca780,x,2.268,3.332,[[-width/2,.914],[width/2,.914],[width/2,0],...arc(rad),[-width/2,0]],.45);
    arch(a,ash,x,2.268,3.557,rad,.178,.093);
    arch(a,ivory,x,2.268,3.596,rad+.032,.092,.099);
    for (let k=0;k<7;k++) {
      const angle = PI*(k+1)/8;
      const cx = x+Math.cos(angle)*.641, cy = 2.268+Math.sin(angle)*.641;
      box(a,k===3 ? ochre : stone,cx,cy,3.664,.084,k===3 ? .232 : .105,.081).rotateZ(angle-PI/2);
    }
  }
  for (let i = 0; i<=5; i++) {
    const x = (i-2.5)*width;
    box(a,ash,x,.514,3.335,.422,.476,.592);
    box(a,ochre,x,.78,3.335,.385,.115,.602);
    round(a,0xd9b991,x,1.484,3.335,.178,.207,1.353,8);
    box(a,stone,x,2.121,3.335,.467,.137,.53);
    box(a,ivory,x,2.243,3.335,.513,.115,.599);
    disk(a,ash,x,2.934,3.582,.127,.082,8);
    disk(a,ivory,x,2.934,3.633,.087,.072,6);
    box(a,stone,x,3.508,3.335,.292,.299,.451);
    box(a,ochre,x,3.673,3.335,.348,.068,.494);
  }
  box(a,ash,0,3.179,3.335,6.923,.084,.519);
  box(a,0xe2c395,0,3.28,3.335,6.98,.116,.591);
}

export function chapel() {
  const g = new T.Group();
  const nave = group(g,-1.926,0,0);
  box(nave,0xba8f6c,-.616,3.065,-.701,5.551,6.13,6.072);
  box(nave,0xe2bf90,0,3.161,2.831,4.146,6.322,1.062);
  box(nave,stone,0,.23,3.335,4.175,.461,.277);
  for(let i=0;i<3;i++) box(nave,[ash,stone,ochre][i],0,.063+.108*i,3.535,3.791-i*.252,.122,.958-.183*i);
  door(nave,0,.31,3.412,.916,2.068,true);
  for (const side of [-1,1]) {
    const x = side*1.638;
    box(nave,ash,x,.642,3.432,.592,.696,.544);
    box(nave,ochre,x,1.024,3.432,.553,.192,.53);
    round(nave,stone,x,2.201,3.432,.198,.231,2.284,8);
    box(nave,ochre,x,3.438,3.432,.576,.237,.561);
    box(nave,ivory,x,3.585,3.432,.666,.118,.61);
    box(nave,stone,side*1.728,5.066,3.363,.363,2.238,.381);
    box(nave,ochre,side*1.728,6.046,3.363,.558,.151,.433);
    round(nave,stone,side*1.728,6.537,3.353,.061,.207,.649,6);
    fruit(nave,ivory,side*1.728,6.884,3.353,.14);
    for(let i=0;i<3;i++) {
      const sideWall = group(nave,side>0 ? 2.158 : -3.389,0,-2.786+i*1.92,side*PI/2);
      box(sideWall,stone,0,2.89,.145,.512,5.785,.409);
      box(sideWall,ochre,0,5.719,.139,.621,.197,.478);
    }
  }
  box(nave,ash,0,3.733,3.416,4.189,.177,.596);
  box(nave,ivory,0,3.862,3.419,4.253,.105,.65);
  box(nave,ash,0,6.175,3.269,4.319,.182,.641);
  box(nave,ochre,0,6.313,3.269,4.406,.124,.712);
  slab(nave,stone,0,6.36,3.207,[[-1.498,0],[-.705,.342],[-.395,.684],[.395,.684],[.705,.342],[1.498,0]],.361);
  disk(nave,ivory,0,6.639,3.427,.235,.187,8);
  cross(nave,0,7.009,3.296,.945);
  clock(nave,0,5.043,3.368);
  tower(g);
  arcade(g);
  return g;
}

export function puesto(color, variant=0) {
  const g = new T.Group();
  for (const x of [-1.546,1.546]) for(const z of [-.766,.766]){
    const h = z>0 ? 2.333 : 2.749;
    box(g,wood,x,h/2,z,.109,h,.108);
    box(g,oak,x,.168,z,.161,.328,.16);
    box(g,ochre,x,h-.303,z,.132,.094,.132);
  }
  for (const s of [-1,1]) {
    box(g,oak,0,s>0 ? 2.338 : 2.743,s*.776,3.313,.118,.116);
    box(g,wood,s*1.557,2.565,0,.091,.128,1.902).rotateX(.259);
  }
  // Two-tone canvas valance with scalloped edges.
  for(let i=0;i<11;i++) {
    const x = (i-5)*.327, c = i%2 ? ivory : color;
    box(g,c,x,2.656,0,.327,.079,2.109).rotateX(.259);
    slab(g,c,x,2.259,1.014,[[.1635,.163],[-.1635,.163],...arc(.1635,6,PI,2*PI)],.068);
  }
  box(g,wood,0,.421,.364,3.132,.838,.855);
  box(g,oak,0,.864,.365,3.41,.106,1.008);
  box(g,color,0,.479,.824,2.902,.714,.08);
  for(const y of [.231,.703]) box(g,ivory,0,y,.871,2.903,.046,.046);
  for(let i=-5;i<=5;i++) box(g,i%2 ? gold : ivory,i*.249,.466,.872,.156,.156,.041).rotateZ(PI*.25);
  const produce = [0xff9938, 0xd93e29, 0x94c447, 0xea4566, 0x924776];
  for(let i=-1;i<=1;i++) {
    const crate = group(g,i*.975,.986,.345);
    crate.rotation.x = .128;
    box(crate,dark,0,.002,0,.947,.128,.795);
    for(const s of [-1,1]) {
      box(crate,0xc88449,0,.086,.396*s,.953,.154,.049);
      box(crate,oak,.451*s,.09,0,.044,.151,.792);
    }
    if(variant%2) {
      for(let j=-1;j<=1;j++) {
        const x = j*.264, z = j===0 ? -.056 : .099, h = j===0 ? .682 : .579;
        round(crate,chili,x,.221,z,.15,.089,.315);
        round(crate,ochre,x,.375,z,.157,.164,.067);
        for(let k=0;k<5;k++) {
          const a = 2*PI*k/5;
          fruit(crate,leaves[k%3],x+.092*Math.cos(a),h-.087,z+.103*Math.sin(a),.086,.145,.087).rotateZ(-.81*Math.cos(a));
          fruit(crate,petals[(i+1+variant+k%2)%4],x+.099*Math.cos(a),h,z+.101*Math.sin(a),.094);
        }
        fruit(crate,gold,x,h+.073,z,.092);
      }
    } else {
      const type = (variant+i+1)%produce.length;
      for(let j=0;j<3;j++) for(let k=0;k<4;k++) {
        const x = (k-1.5)*.206, z = (j-1)*.213;
        fruit(crate,produce[type],x,.179,z,.126,.131,.125);
        if(k<3 && j<2) {
          fruit(crate,produce[type],x+.1,.332,z+.105,.119,.126,.112);
          fruit(crate,leaves[k],x+.144,.441,z+.105,.073,.029,.045).rotateZ(.41);
        }
      }
    }
  }
  return g;
}
