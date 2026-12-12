import { CanvasTexture, SRGBColorSpace } from 'three'

const lead = '#191136', gold = '#ffc138', honey = '#fff499', pearl = '#fffbdf'
const red = '#dd2445', amber = '#fc7221', pink = '#ed387f', plum = '#99195d'
const blue = '#133bb3', indigo = '#342486', sky = '#38c8fa', ice = '#afffff'
const jade = '#079370', grass = '#82cf43', aqua = '#00d2be'
const turn = Math.PI * 2

function panel(width, height, outline, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')
  c.lineJoin = c.lineCap = 'round'
  c.clip(new Path2D(outline))

  function pane(d, color, thickness = 3.8, edge = lead) {
    const p = new Path2D(d)
    if (color) { c.fillStyle = color; c.fill(p) }
    if (thickness) { c.strokeStyle = edge; c.lineWidth = thickness; c.stroke(p) }
  }

  function gem(x, y, r, color, thickness = 3.8) {
    const p = new Path2D()
    p.arc(x, y, r, 0, turn)
    pane(p, color, thickness)
  }

  function at(x, y, angle, scale, draw) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(scale, scale)
    draw()
    c.restore()
  }

  function wheel(x, y, count, draw) {
    for (let i = 0; i < count; i++) at(x, y, i*turn/count, 1, () => draw(i))
  }

  function flower(x, y, size, a, b, petals = 7) {
    at(x, y, -.2, size/40, () => {
      wheel(0, 0, petals, i => pane('M0 -4 Q-27 -34 0 -40 Q27 -34 0 -4Z', i%2 ? a : b, 4.6))
      gem(0, 0, 13, gold, 4)
      gem(-2, -3, 5, honey, 0)
    })
  }
  pane(outline, indigo, 0)
  draw({ c, pane, gem, at, wheel, flower })
  // A pool of backlight, with just enough grain for the unevenness of hand-blown glass.
  const glow = c.createRadialGradient(width*.48, height*.41, 0, width*.48, height*.41, height*.6)
  glow.addColorStop(0, 'rgba(255,254,178,.19)')
  glow.addColorStop(.65, 'rgba(255,207,88,.03)')
  glow.addColorStop(1, 'rgba(19,4,38,.31)')
  c.fillStyle = glow
  c.fillRect(0, 0, width, height)
  pane(outline, null, 12)
  const img = c.getImageData(0, 0, width, height)
  const data = img.data
  let seed = 7213
  for (let i = 0; i < data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const noise = (seed >>> 28) - 7
    data[i] += noise
    data[i+1] += noise
    data[i+2] += noise
  }
  c.putImageData(img, 0, 0)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function popo({ pane, gem, at, flower }) {
  // Concentric sky over the smoking summit.
  for (const [radius, color] of [[332,blue], [284,'#0678ce'], [238,sky], [192,ice], [148,honey], [103,gold], [65,amber]])
    gem(151, 303, radius, color)
  for (let i = -6; i <= 6; i++)
    at(151,303,i*.285,1,() => pane('M0 -65 V-335', null, 2.7))
  for (const [x,y] of [[76,114],[240,204],[95,64],[54,256]])
    at(x,y,0,1,() => pane('M0 -21 L6 -5 19 0 5 5 0 21 -5 5 -19 0 -5 -5Z', honey, 3))

  pane('M133 295 C94 252 123 233 110 212 C79 157 133 145 145 119 C163 80 107 87 123 24 L182 21 C156 88 272 47 254 129 Q242 172 192 147 C237 222 150 200 171 295Z', ice)
  pane('M152 284 C169 231 108 213 138 173 C171 127 199 127 189 99 Q175 65 213 74 C263 77 246 144 211 121 C250 182 155 162 155 206 C185 238 167 257 159 287Z', pearl)
  pane('M128 258 Q72 231 95 192 Q89 228 138 219Z', '#77c2f0')
  pane('M124 192 C102 130 200 139 172 89 C149 47 211 44 206 71 Q174 57 191 101 C212 153 136 142 124 192Z', '#faf2c6')
  pane('M133 293 Q120 273 131 259 L148 275 L148 243 Q173 259 171 284 L188 269 L177 293Z', red)
  pane('M145 296 L155 268 167 297Z', gold, 2)

  pane('M-5 442 L75 380 109 331 129 289 176 289 224 364 329 442 V530 H-5Z', '#99518e')
  pane('M-5 442 L75 380 109 331 130 287 138 320 108 400 57 435 115 421 171 487 H-5Z', '#fe9859')
  pane('M155 299 L123 435 76 489 159 481 192 389Z', '#c34576')
  pane('M162 300 L210 446 315 491 340 439 231 361Z', indigo)
  pane('M185 331 L239 392 299 421 250 416 220 391Z', '#627aca', 3)
  pane('M128 288 H176 L199 326 218 354 188 344 193 367 160 321 150 375 142 336 115 384 122 333 83 372 103 333Z', pearl)
  pane('M165 299 L176 303 199 326 218 354 188 344Z', sky, 2.8)
  pane('M127 288 Q149 277 177 288 Q162 306 127 288Z', amber)
  pane('M136 289 Q156 285 166 290', null, 4, honey)

  pane('M-5 369 Q79 380 152 464 L302 402 330 421 V630 H-5Z', '#137a8a')
  pane('M-5 412 L41 422 86 454 116 451 174 486 323 481 330 630 -5 630Z', grass)
  pane('M330 379 Q286 369 214 433 Q144 492 42 503 L-7 573 330 630Z', jade)
  pane('M321 424 Q202 483 188 508 Q91 506 35 580 L-4 630 H329Z', '#b8e63b')
  pane('M199 443 Q87 491 170 501 C284 519 115 535 93 575 Q74 596 202 630 H323 C34 549 303 557 246 505 C221 484 103 496 199 443Z', sky)
  pane('M249 515 C240 543 53 560 252 618', null, 5, ice)
  for (const [x,y,s] of [[58,521,1],[94,516,.68],[256,495,.95],[278,495,.69],[49,559,1.14]]) {
    at(x,y,0,s,() => {
      pane('M0 0 V-72', null, 8)
      pane('M0 -119 L-16 -82 -9 -82 -26 -54 -16 -55 -33 -21 0 -31 31 -21 15 -55 24 -54 8 -82 14 -82Z', '#056858')
      pane('M0 -119 V-31 L31 -21 15 -55 24 -54 8 -82 14 -82Z', '#135469', 2)
    })
  }
  pane('M14 531 Q92 509 177 628 H12Z M313 541 Q247 508 196 628 H311Z', jade)
  flower(55,565,39,red,pink)
  flower(105,597,29,amber,gold)
  flower(264,587,44,amber,red)
}

function izta({ pane, gem, wheel, at, flower }) {
  // The sun's alternating rays frame the long profile of the sleeping mountain.
  gem(160,191,316,'#1092db')
  wheel(160,191,16,i => {
    pane('M-21 -60 L-18 -122 0 -238 18 -122 21 -60Z', i%2 ? gold : amber)
    pane('M-19 -107 L0 -147 19 -107 0 -73Z', i%2 ? amber : honey, 3)
    pane('M-27 -131 L-48 -230 0 -238Z', i%2 ? sky : blue, 3)
  })
  gem(160,191,83,red)
  gem(160,191,71,gold)
  gem(160,191,62,'#ffe770',2.4)
  pane('M108 178 Q125 157 146 177 M174 177 Q195 157 212 178',null,6)
  pane('M111 188 Q126 207 143 189 M177 189 Q194 207 209 188',null,5)
  pane('M159 177 Q154 194 149 206 L163 210',null,4)
  gem(122,211,9,'#ff9152',0)
  gem(198,211,9,'#ff9152',0)
  pane('M138 220 Q159 227 182 220 Q161 251 138 220Z',red,3)
  pane('M-4 346 Q68 297 138 324 Q206 338 248 311 Q291 287 329 301 V510 H-4Z',ice)
  pane('M-5 379 L64 352 144 362 233 343 328 349 V499 H-5Z',sky)
  pane('M-5 418 L49 366 83 318 108 307 132 340 156 347 181 331 218 335 236 357 252 354 325 412 V510 H-5Z', '#6194dd')
  pane('M-6 419 L40 377 66 360 86 329 99 326 55 421 47 447Z',blue)
  pane('M106 313 L152 365 190 352 212 391 218 338 242 367 272 395 301 436 202 465 163 392 145 416 110 373 83 410Z',indigo)
  pane('M-5 419 L49 366 83 318 108 307 132 340 156 347 181 331 218 335 236 357 252 354 289 389 254 376 246 394 217 370 189 384 174 364 149 378 147 365 129 365 106 337 96 364 76 379 85 351 68 370 55 370Z',pearl)
  pane('M107 309 L129 339 150 347 129 353 110 332Z M185 334 L215 337 239 363 210 350 183 365Z',ice,2)
  pane('M-5 389 Q79 383 184 451 L328 425 V606 H-5Z',jade)
  pane('M322 375 Q251 377 162 429 Q104 467 -6 453 V625 H322Z', grass)
  pane('M318 410 Q190 443 124 497 Q76 474 -6 480 V630 H320Z', '#067665')
  pane('M-5 472 L33 451 52 447 94 475 V547 H-5Z M192 498 L262 451 332 499 V546 H192Z', gold)
  pane('M10 475 L54 432 111 475Z M211 493 L257 446 319 493Z',red)
  pane('M57 520 V486 H76 V520 M257 520 V490 H271 V520Z',indigo)

  // A little chapel and bell tower tucked into the green foothills.
  pane('M111 521 V453 L175 402 229 453 V521Z',honey)
  pane('M110 458 L175 396 238 458 H220 L175 415 127 458Z',red)
  pane('M85 519 V398 H137 V519Z', '#ffdf86')
  pane('M77 399 C87 387 104 384 111 360 C118 384 134 387 145 399Z',amber)
  pane('M111 361 V337 M103 346 H119',null,7)
  pane('M111 360 V337 M103 346 H119',null,3,gold)
  pane('M96 442 V422 A15 15 0 0 1 126 422 V442Z',indigo)
  pane('M102 436 L106 420 Q111 411 117 420 L121 436Z',gold,2)
  pane('M83 450 H139 V461 H83Z',amber)
  gem(175,448,14,blue)
  gem(175,448,7,ice,2)
  pane('M155 523 V493 A20 20 0 0 1 195 493 V523Z',plum)
  pane('M-5 522 H322 V633 H-5Z',grass)
  pane('M153 523 H198 L274 623 H52Z',gold)
  pane('M136 548 H216 M103 582 H241 M173 525 L171 620',null,3,amber)
  for (const s of [-1,1]) {
    at(160+102*s,612,0,1,() => {
      for(let i=-3;i<=3;i++)
        at(0,0,i*.37,1,() => pane('M0 0 Q-23 -53 0 -99 Q20 -54 0 0Z',i%2 ? '#147ca1' : aqua))
    })
  }
  flower(73,595,29,pink,plum)
  flower(248,602,26,red,amber)
}

function monarch({ c, pane, gem, at, wheel, flower }) {
  gem(160,295,333,blue)
  for (const [radius, color] of [[235,'#186bcc'],[197,sky],[164,aqua],[134,ice],[93,honey]])
    gem(160,295,radius,color)
  wheel(160,295,20,() => pane('M0 -93 V-334',null,3))
  for (const s of [-1,1]) {
    c.save()
    c.translate(160,0)
    c.scale(s,1)
    pane('M0 626 C47 553 152 502 149 411 L149 610Z',jade)
    pane('M0 622 Q43 574 24 489 Q91 545 0 622Z M36 580 Q68 496 116 514 Q100 560 36 580Z',grass)
    pane('M0 595 Q78 482 48 403 M75 351 Q86 403 59 491',null,7)
    pane('M63 445 Q16 397 36 375 Q75 395 63 445 M65 443 Q75 375 123 370 Q117 418 65 443Z',jade)
    pane('M8 283 C-10 208 81 168 58 87 Q107 120 54 198Z',jade)
    pane('M61 177 Q66 95 123 125 Q113 169 61 177Z',grass)
    // Four lobes, with individually leaded orange and amber cells.
    pane('M0 288 C52 232 143 265 108 346 Q78 409 30 381 Q0 360 0 288Z',lead)
    pane('M9 308 C35 300 82 310 81 345 C51 389 18 356 9 308Z',amber)
    pane('M10 303 Q79 263 98 311 L83 339 Q64 301 10 303Z',red)
    pane('M11 309 Q45 340 34 363 M12 307 Q55 321 64 358 M18 304 L65 285 M45 307 L89 294',null,4)
    pane('M1 303 C12 238 92 145 128 164 C152 173 132 253 99 283 Q69 310 1 303Z',lead)
    pane('M9 292 Q38 222 108 185 Q82 226 71 249Z',gold)
    pane('M10 296 L72 250 Q85 267 89 278 Q56 295 10 296Z',amber)
    pane('M70 252 L107 187 Q130 209 107 246 L91 275Z',amber)
    pane('M34 277 Q78 252 117 222 M45 260 Q49 239 75 224 M35 295 L54 275 77 285 M63 257 L70 279 60 289',null,3.5)
    for(const [x,y,r] of [[118,180,6],[126,195,4],[125,219,3],[115,242,4],[108,256,4],[99,271,4],[104,325,4],[96,343,4],[85,356,5],[72,369,4],[53,374,5],[37,373,3]])
      gem(x,y,r,honey,0)
    pane('M0 263 Q12 211 35 207',null,4)
    gem(36,206,5,gold,2)
    c.restore()
  }
  pane('M160 260 Q184 286 160 350 Q136 286 160 260Z',lead)
  gem(160,259,10,lead)
  for (let y=279; y<330; y+=13) gem(160,y,3.8,gold,0)
  flower(160,103,49,pink,red,8)
  flower(98,450,43,red,amber)
  flower(221,439,39,pink,plum)
  flower(159,526,53,amber,gold,9)
  flower(58,557,31,pink,red)
  flower(243,553,40,red,pink)
  gem(160,598,13,sky)
}

function border({pane, at, gem}) {
  pane('M161 13 A147 147 0 0 1 307 160 V627 H13 V160 A147 147 0 0 1 161 13Z',null,29,lead)
  pane('M160 15 A145 145 0 0 1 305 160 V625 H15 V160 A145 145 0 0 1 160 15Z',null,19,gold)
  pane('M160 15 A145 145 0 0 1 305 160 V625 H15 V160 A145 145 0 0 1 160 15Z',null,12,blue)
  function inlay(x,y,angle,i) {
    at(x,y,angle,1,() => {
      pane('M0 -11 L16 0 0 11 -16 0Z',i%2 ? red : aqua,2.5)
      gem(0,0,3,honey,0)
    })
  }
  for (let i = -7; i <= 7; i++) {
    const a = i*Math.PI/14
    inlay(160+145*Math.sin(a),160-145*Math.cos(a),a,i)
  }
  for (let i = 1; i <= 14; i++) {
    inlay(15,160+i*31,Math.PI/2,i+1)
    inlay(305,160+i*31,Math.PI/2,i+1)
  }
  for (let i = -4; i <= 4; i++) inlay(160+32*i,625,0,i)
}

export function lancetGlass(variant = 0) {
  const scene = [popo, izta, monarch][variant%3] || popo
  return panel(320,640,'M0 640 V160 A160 160 0 0 1 320 160 V640Z', tools => {
    scene(tools)
    border(tools)
  })
}

export function roseGlass() {
  return panel(512,512,'M0 256 A256 256 0 1 1 512 256 A256 256 0 1 1 0 256Z', ({pane,gem,wheel,at,flower}) => {
    for (const [r,color] of [[249,gold],[241,blue],[217,gold],[211,indigo]]) gem(256,256,r,color)
    wheel(256,256,48,i => {
      pane('M0 -241 L14 -229 0 -217 -14 -229Z', i%2 ? red : aqua, 3)
      gem(0,-229,4,honey,0)
    })
    wheel(256,256,12,i => {
      at(0,0,turn/24,1,() => {
        pane('M0 -208 Q-54 -167 0 -95 Q54 -167 0 -208Z', sky)
        pane('M0 -202 Q-33 -167 0 -129 Q33 -167 0 -202Z', aqua)
        gem(0,-169,13,blue)
        gem(0,-169,7,ice,2)
      })
      pane('M0 -209 C-85 -161 -14 -93 0 -65 C14 -93 85 -161 0 -209Z',gold)
      pane('M0 -198 C-58 -142 -15 -128 0 -83 C15 -128 58 -142 0 -198Z',i%2 ? plum : red)
      pane('M0 -177 Q-30 -138 0 -113 Q30 -138 0 -177Z',i%2 ? pink : amber)
      pane('M0 -191 V-94',null,3)
      gem(0,-143,9,honey,3)
    })
    gem(256,256,94,gold)
    gem(256,256,84,blue)
    wheel(256,256,12,() => {
      pane('M0 -83 L19 -61 0 -35 -19 -61Z',aqua)
      gem(0,-63,7,ice,3)
    })
    flower(256,256,57,red,pink,8)
    gem(256,256,21,gold)
    gem(256,256,13,honey,2)
    gem(253,253,7,pearl,0)
  })
}
