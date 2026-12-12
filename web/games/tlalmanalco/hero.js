import * as T from 'three'

const teal = '#00c8c4', jade = '#007887', ice = '#a5fff4'
const berry = '#f01b6d', plum = '#980c52', ink = '#26133e', gold = '#ffb521', light = '#fff189'
const skin = '#d98958', hair = '#492032', tau = Math.PI * 2

function painted(w,h,draw){
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')
  c.lineJoin = c.lineCap = 'round'
  const path = (d,color,line,width) => {
    const p = new Path2D(d)
    if(color){c.fillStyle = color; c.fill(p)}
    if(line){c.strokeStyle = line; c.lineWidth = width; c.stroke(p)}
  }
  const oval = (x,y,rx,ry,color) => {
    c.beginPath()
    c.ellipse(x,y,rx,ry,0,0,tau)
    c.fillStyle = color
    c.fill()
  }
  const star = (x,y,r,color,border,width) => {
    let d = ''
    for(let i=0;i<10;i++){
      const radius = i%2 ? r*.5 : r
      d += (i?'L':'M')+(x+Math.sin(i*Math.PI/5)*radius)+' '+(y-Math.cos(i*Math.PI/5)*radius)
    }
    path(d+'Z',color,border,width)
  }
  draw(c,path,oval,star)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 2
  return texture
}

// Longitude zero faces forward. The crossed cords at the seam face the chase camera.
function mask(closed){
  return painted(1536,768,(c,path,oval,star)=>{
    c.scale(.75,.75)
    const base = c.createLinearGradient(0,0,0,1024)
    base.addColorStop(0,jade)
    base.addColorStop(.43,teal)
    base.addColorStop(.62,'#00afbc')
    base.addColorStop(1,'#004574')
    c.fillStyle=base
    c.fillRect(0,0,2048,1024)
    for(const s of [-1,1]){
      c.save()
      c.translate(1024,512)
      c.scale(s,1)
      path('M 68 -206 Q 312 -353 523 -512 H 702 Q 399 -212 192 -191 Z',jade)
      path('M 0 -512 H 202 L 0 -233',ink)
      path('M 0 -512 H 154 L 0 -271',berry)
      path('M 157 -512 L 0 -269',null,gold,14)
      // Swept wings and a double piping around the eye openings.
      path('M 4 -132 Q 55 -206 223 -188 Q 394 -184 548 -275 Q 518 -162 413 -113 Q 503 -110 535 -132 Q 488 -13 366 6 L 471 32 Q 391 104 313 98 Q 183 150 73 172 Q 11 91 4 -132Z',ink)
      path('M 17 -116 Q 87 -182 219 -167 Q 386 -163 501 -233 Q 440 -139 341 -104 Q 406 -71 491 -102 Q 415 -24 315 -20 L 420 42 Q 359 80 280 80 L 82 149 Q 29 64 17 -116Z',gold)
      path('M 30 -97 Q 94 -141 197 -144 Q 343 -136 430 -186 Q 318 -92 238 -99 Q 314 -37 418 -65 Q 359 -15 267 -30 L 362 39 Q 275 36 88 129 Q 43 50 30 -97Z',berry)
      path('M 17 -55 Q 100 -170 302 -71 Q 289 85 175 130 Q 53 172 17 -55Z',ink)
      path('M 31 -48 Q 103 -145 282 -63 Q 267 81 169 115 Q 66 147 31 -48Z','#f4ac74')
      path('M 55 -39 Q 126 -119 230 -86 Q 155 -102 75 -23Z','#491e34')
      if(!closed){
        oval(148,32,69,82,ink)
        oval(147,36,65,76,'#fff9e9')
        oval(142,32,53,75,ink)
        oval(141,42,47,64,'#9f452b')
        oval(140,65,38,35,'#e99339')
        oval(141,24,41,57,'#27132b')
        path('M 90 -5 Q 137 -67 212 -44 L 233 -64 Q 228 -26 191 -21Z',ink)
        oval(124,-7,19,22,'white')
        oval(164,39,10,12,'white')
      }else path('M 79 47 Q 143 -26 209 35',null,ink,17)
      oval(231,60,17,9,'#fa856e')
      path('M 118 184 Q 355 93 492 149 L 355 158 L 418 211 L 257 173 L 173 272 Z',jade)
      path('M 191 181 L 321 146 L 221 206 L 191 242 Z',ice)
      // The mask continues around the temples into the back panels.
      path('M 590 -440 Q 701 -68 980 -106 L 976 142 Q 764 146 600 18 L 745 42 Q 574 -64 525 -199 L 664 -138 Z',ink)
      path('M 624 -313 Q 715 -66 962 -84 L 959 117 Q 825 104 687 44 L 840 71 Q 649 -24 579 -147 L 708 -96Z',gold)
      path('M 675 -189 Q 775 -63 964 -57 L 955 86 Q 713 7 644 -95 L 783 -42 Z',berry)
      path('M 757 -186 L 815 -233 L 872 -187 L 815 -146Z',light)
      star(549,65,54,gold,ink,11)
      star(549,65,25,light)
      star(790,199,57,ice,jade,8)
      c.restore()
    }
    c.save()
    c.translate(1024,512)
    star(0,-189,108,gold,ink,16)
    star(0,-189,74,light)
    star(0,-189,49,berry)
    path('M -116 252 Q -112 136 0 97 Q 112 136 116 252 Q 0 349 -116 252Z',skin,ink,30)
    path('M -116 252 Q -112 136 0 97 Q 112 136 116 252 Q 0 349 -116 252Z','#ffb97c',gold,13)
    path('M -17 147 Q 0 161 17 147',null,'#c56c46',7)
    path('M -66 181 Q 0 198 66 181 C 37 273 -37 273 -66 181Z','#79243f','#611c2e',6)
    path('M -32 235 Q 0 204 32 235 Q 0 259 -32 235','#ff7191')
    path('M -56 185 Q 0 198 56 185 L 48 199 Q 0 211 -48 199Z','#fffdeb')
    c.restore()
    for(const x of [0,2048]){
      c.save()
      c.translate(x,512)
      path('M -114 -512 H 114 L 84 240 L 0 440 L -84 240Z',jade,ink,10)
      path('M -70 -512 H 70 L 52 206 L 0 279 L -52 206Z',ink)
      for(let row=-2;row<=3;row++){
        for(const sign of [-1,1]){
          oval(sign*65,row*58,16,16,gold)
          oval(sign*65,row*58,10,10,ink)
          if(row!==3){
            const lace='M '+sign*65+' '+row*58+' L '+(-sign*65)+' '+(row+1)*58
            path(lace,null,ink,22)
            path(lace,null,'#fff0bc',12)
          }
        }
      }
      star(0,246,57,light,plum,10)
      c.restore()
    }
  })
}

function cloak(){
  return painted(512,512,(c,path,oval,star)=>{
    c.translate(256,0)
    c.fillStyle=berry
    c.fillRect(-256,0,512,512)
    for(const s of [-1,1]){
      c.save()
      c.scale(s,1)
      path('M 128 0 L 217 312 L 167 230 L 224 445 L 256 458 V 0Z',plum)
      path('M 244 0 V 486 H -1',null,gold,24)
      path('M 229 0 V 465 H -1',null,light,5)
      path('M 52 193 Q 127 184 198 115 Q 187 195 133 227 L 188 205 Q 160 282 65 297Z',teal,ink,15)
      path('M 52 193 Q 127 184 198 115 Q 187 195 133 227 L 188 205 Q 160 282 65 297Z',teal,light,7)
      path('M 61 244 L 146 192 L 121 226Z',ice)
      path('M 68 310 L 166 278 L 106 354 L 82 347Z',gold,plum,6)
      path('M 56 367 L 77 393 L 56 422 L 34 393Z',light)
      c.restore()
    }
    path('M -256 501 H 256',null,plum,19)
    star(0,237,123,gold,ink,17)
    star(0,237,123,gold,light,7)
    star(0,237,80,light)
    star(0,237,48,plum)
    star(0,237,33,berry)
    star(0,88,30,light)
    star(0,392,23,ice)
  })
}

// Bake the rigid details on each animated joint into a single vertex-coloured mesh.
function joint(parent,x,y,z){
  const node=new T.Group()
  parent.add(node)
  node.position.set(x,y,z)
  const positions=[],normals=[],colors=[]
  function add(geometry,color,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
    const g=geometry.index ? geometry.toNonIndexed() : geometry
    g.scale(sx,sy,sz).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
    const {position,normal}=g.attributes
    positions.push(...position.array)
    normals.push(...normal.array)
    const {r,g:green,b}=new T.Color(color)
    for(let i=0;i<position.count;i++) colors.push(r,green,b)
  }
  function orb(...args){add(new T.SphereGeometry(1,12,8),...args)}
  function band(color,y,top,bottom,height,depth=1,z=0){
    add(new T.CylinderGeometry(top,bottom,height,14),color,0,y,z,1,1,depth)
  }
  function badge(color,x,y,z,r,ry=0){
    const shape=new T.Shape()
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5, d=i%2 ? .52 : 1
      shape[i?'lineTo':'moveTo'](Math.sin(a)*d,Math.cos(a)*d)
    }
    shape.closePath()
    const star=new T.ExtrudeGeometry(shape,{depth:.18,bevelThickness:.07,bevelSize:.07,bevelSegments:1})
    add(star,color,x,y,z,r,r,r,0,ry)
  }
  function finish(){
    const g=new T.BufferGeometry()
    for(const [name,array] of [['position',positions],['normal',normals],['color',colors]])
      g.setAttribute(name,new T.Float32BufferAttribute(array,3))
    node.add(new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:23,specular:0x17101a})))
    return node
  }
  return {node,orb,band,badge,finish}
}

function makeCape(parent){
  const geometry=new T.PlaneGeometry(1,1,20,16)
  const material=new T.MeshLambertMaterial({map:cloak(),side:T.DoubleSide})
  const cape=new T.Mesh(geometry,material)
  parent.add(cape)
  const {uv,position}=geometry.attributes
  return (time,lift)=>{
    for(let i=0;i<position.count;i++){
      const u=2*uv.getX(i)-1, v=1-uv.getY(i)
      const wave=Math.sin(v*6-time*7+u*2)
      const x=u*(.223+v*(.15+.055*lift))+.029*wave*v*v
      const y=.435-v*(.635-.158*lift)+v*v*(.037*u*u+.015*Math.cos(8*u)+.04*lift*wave)
      const z=-.119-.062*Math.sin(v*Math.PI)-v*(.22+.31*lift)+.028*Math.cos(12*u)+v*.027*wave
      position.setXYZ(i,x,y,z)
    }
    position.needsUpdate=true
    geometry.computeVertexNormals()
  }
}

function makeHead(parent){
  const head=joint(parent,0,.795,.01)
  const open=mask(false), shut=mask(true)
  const sphere=new T.SphereGeometry(1,52,36)
  sphere.rotateY(-Math.PI/2).scale(.411,.396,.376)
  const {position}=sphere.attributes
  for(let i=0;i<position.count;i++){
    const y=position.getY(i)
    const cheek=1+.042*Math.exp(-Math.pow((y+.139)*8,2))
    position.setX(i,position.getX(i)*cheek)
    position.setZ(i,position.getZ(i)*cheek)
  }
  sphere.computeVertexNormals()
  const maskMesh=new T.Mesh(sphere,new T.MeshPhongMaterial({map:open,specular:0x191a20,shininess:32}))
  head.node.add(maskMesh)
  for(const s of [-1,1]){
    head.orb(skin,s*.395,-.068,.004,.055,.081,.05)
    head.orb(gold,s*.415,-.128,.018,.031,.031,.032)
    head.badge(light,s*.418,-.168,.025,.042,s*.58)
    // Small raised golden wing tips on the mask.
    head.orb(gold,s*.368,.158,.065,.049,.128,.062,.21,0,-s*.47)
    head.orb(berry,s*.399,.133,.044,.035,.09,.058,.17,0,-s*.51)
    head.orb(gold,s*.415,.081,.012,.026,.074,.052,.17,0,-s*.48)
  }
  head.orb(plum,0,.269,-.252,.145,.102,.12,.4)
  head.orb(gold,.016,.314,-.29,.135,.089,.113,.4)
  const tail=joint(head.node,.026,.307,-.292)
  tail.orb(hair,.115,.085,-.081,.177,.126,.137,-.13,.33,.22)
  tail.orb(hair,.233,.039,-.136,.154,.134,.157,.16,.37,-.68)
  tail.orb(hair,.307,-.057,-.172,.138,.147,.124,.16,.42,-.47)
  tail.orb(hair,.368,-.13,-.184,.117,.109,.108,.16,.44,-.49)
  tail.orb(hair,.444,-.163,-.158,.114,.069,.071,.22,-.34,.07)
  tail.orb('#6c2f39',.228,.074,-.189,.098,.069,.115,.29,.21,-.72)
  tail.orb('#833d40',.191,.151,-.09,.08,.031,.081,-.26,.12,-.34)
  tail.orb('#6c2f39',.329,-.069,-.241,.085,.088,.064,.23,.2,-.57)
  tail.orb('#6c2f39',.45,-.149,-.197,.093,.05,.043,.16,-.33,.19)
  // Flower pin on the left of the ponytail band.
  for(let i=0;i<6;i++){
    const a=i*tau/6
    head.orb(berry,-.105+.063*Math.cos(a),.303+.065*Math.sin(a),-.343,.046,.044,.038)
  }
  head.orb(gold,-.105,.303,-.371,.044,.044,.036)
  tail.finish()
  head.finish()
  return (t,pace,run,air,win)=>{
    const blink=t%4.72
    maskMesh.material.map=(blink>4.55&&blink<4.69) ? shut : open
    head.node.rotation.set(-.13*run-.07*air-.1*win+.014*Math.sin(3*t),
      .085*Math.sin(1.34*t)*(1-run)-.105*run*Math.sin(pace),
      .03*Math.sin(1.76*t)+.043*run*Math.cos(pace))
    tail.node.rotation.set(.12*Math.cos(3*t)+.22*run*Math.cos(2*pace)+.45*air,
      .06*Math.sin(3*t)+.19*run*Math.sin(pace),
      .047*Math.sin(3*t)+.12*run*Math.cos(2*pace)+.12*air)
  }
}

function makeLeg(parent,s){
  const leg=joint(parent,.108*s,0,0)
  leg.orb(ink,0,-.109,0,.096,.171,.106)
  leg.band(berry,-.131,.102,.098,.059,1.12)
  leg.band(gold,-.16,.101,.098,.018,1.12)
  const boot=joint(leg.node,0,-.236,0)
  boot.orb(jade,0,-.064,0,.097,.147,.097)
  boot.band(teal,-.093,.106,.086,.174)
  boot.band(gold,-.014,.108,.11,.037)
  boot.band(ice,-.029,.112,.111,.012)
  boot.band(berry,-.161,.096,.097,.047)
  boot.orb(plum,0,-.251,.039,.107,.054,.152)
  boot.orb(light,0,-.236,.04,.11,.048,.154)
  boot.orb(teal,0,-.209,.043,.111,.082,.155)
  boot.orb(jade,0,-.198,-.049,.101,.062,.064)
  boot.orb(gold,0,-.2,-.075,.063,.037,.035)
  boot.badge(gold,0,-.083,.1,.058)
  boot.badge(light,0,-.083,.11,.032)
  boot.finish()
  leg.finish()
  return (angle,bend)=>{
    leg.node.rotation.x=angle
    boot.node.rotation.x=bend
  }
}

function makeArm(parent,s){
  const arm=joint(parent,.206*s,.397,.008)
  arm.orb(skin,0,-.092,0,.075,.156,.078)
  arm.orb(teal,0,-.023,0,.097,.098,.099)
  arm.band(gold,-.079,.09,.079,.031)
  const fist=joint(arm.node,0,-.182,0)
  fist.orb(plum,0,-.062,0,.078,.107,.076)
  fist.band(berry,-.075,.091,.082,.111)
  fist.band(gold,-.026,.092,.093,.035)
  fist.band(light,-.044,.094,.094,.011)
  fist.band(teal,-.122,.089,.088,.043)
  fist.orb(ink,0,-.19,-.011,.086,.086,.093)
  fist.orb(teal,0,-.194,.021,.099,.093,.1)
  fist.orb(jade,-s*.056,-.173,.08,.052,.065,.045)
  fist.badge(gold,s*.071,-.079,.055,.045,s*.87)
  arm.finish()
  fist.finish()
  return (swing,run,air,win,t)=>{
    arm.node.rotation.x=swing-.17-.19*air
    arm.node.rotation.z=s*(.25+.08*run+.91*air+2.19*win+.065*Math.sin(t*3.2))
    fist.node.rotation.x=-.52-.43*run+.38*air+.27*win
  }
}

export function makeHero(){
  const root=new T.Group()
  const hips=new T.Group()
  root.add(hips)
  const body=joint(hips,0,0,0)
  body.orb(ink,0,.066,0,.198,.146,.147)
  body.band(teal,.254,.235,.158,.297,.75)
  body.band(jade,.147,.179,.181,.077,.855)
  body.band(gold,.143,.195,.195,.059,.83)
  body.orb(plum,0,.143,.158,.084,.073,.024)
  body.badge(light,0,.145,.178,.059)
  body.orb(berry,0,.424,-.019,.264,.082,.191)
  body.orb(plum,0,.401,.122,.177,.078,.083)
  body.orb(gold,0,.395,.192,.061,.061,.018)
  body.orb(ice,0,.395,.202,.038,.038,.016)
  body.badge(ink,0,.276,.164,.091)
  body.badge(light,0,.276,.18,.07)
  body.finish()
  const face=makeHead(body.node)
  const cape=makeCape(body.node)
  const limbs=[-1,1].map(s=>({s,leg:makeLeg(hips,s),arm:makeArm(body.node,s)}))

  let pace=0,run=0,air=0,cheer=0
  function animate(time,dt,speed,jump,win){
    const blend=1-Math.exp(-15*dt)
    run+=((win?0:speed)-run)*blend
    air+=(Math.min(1,Math.max(0,jump*4))-air)*blend
    cheer+=((win?1:0)-cheer)*blend
    pace+=dt*(6+7*run)*(1-air)
    const stride=run*(1-air)
    const step=Math.sin(pace)*stride
    const idle=.005*(1+Math.sin(3*time))*(1-run)
    hips.position.y=.539+idle+stride*(.017-.043*step*step)+cheer*.05*Math.abs(Math.sin(5*time))
    body.node.rotation.set(.15*stride+.075*air,.123*step,-.054*step+.05*cheer*Math.sin(time*6))
    face(time,pace,stride,air,cheer)
    cape(time,Math.max(stride,air,cheer*.48))
    for(const {s,leg,arm} of limbs){
      const bend=.047+stride*(.18+.69*Math.max(0,-s*Math.cos(pace)))+air*(s>0?1.28:.54)
      leg(s*.727*step-.51*bend+s*.51*air,bend)
      arm(-s*.78*step,stride,air,cheer,time)
    }
  }
  animate(0,0,0,0,false)
  return {root,animate}
}
