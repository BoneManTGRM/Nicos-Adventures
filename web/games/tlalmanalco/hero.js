import * as T from 'three'

const teal = '#00c8c4', jade = '#007887', ice = '#a5fff4'
const berry = '#ed164c', plum = '#9a0a38', ink = '#151331', gold = '#ffb521', light = '#fff189'
const skin = '#db8954', tau = Math.PI * 2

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
      // El Rayo's angular eye panels, gold lightning bolts and broad brows.
      path('M 4 -94 L 215 -194 161 -115 551 -261 385 -72 490 -89 310 104 79 162Z',ink)
      path('M 19 -84 L 177 -159 120 -83 482 -215 309 -34 435 -63 282 83 83 147Z',gold)
      path('M 20 -67 L 384 -160 265 -47 367 -55 248 68 66 125Z',berry)
      path('M 18 -62 L 200 -112 286 -70 257 70 135 117 52 93Z',ink)
      path('M 36 -50 L 198 -93 263 -59 239 56 135 99 66 78Z','#f3aa70')
      path('M 50 -43 L 186 -86 239 -65 187 -61 65 -8Z',ink)
      if(!closed){
        oval(148,32,75,61,ink)
        oval(147,35,69,55,'#fff9e9')
        oval(142,32,50,57,ink)
        oval(141,42,43,45,'#9f452b')
        oval(140,62,34,21,'#e99339')
        oval(141,25,37,43,ink)
        oval(125,5,16,16,'white')
        oval(164,39,7,7,'white')
      }else path('M 79 47 Q 143 -26 209 35',null,ink,17)
      path('M 128 157 L 401 72 326 142 462 133 204 274 249 179 162 213Z',jade)
      path('M 175 155 L 339 108 285 156 378 143 225 224 261 164Z',light)
      // The mask continues around the temples into the back panels.
      path('M 590 -440 Q 701 -68 980 -106 L 976 142 Q 764 146 600 18 L 745 42 Q 574 -64 525 -199 L 664 -138 Z',ink)
      path('M 624 -313 Q 715 -66 962 -84 L 959 117 Q 825 104 687 44 L 840 71 Q 649 -24 579 -147 L 708 -96Z',gold)
      path('M 675 -189 Q 775 -63 964 -57 L 955 86 Q 713 7 644 -95 L 783 -42 Z',berry)
      path('M 812 -324 L 726 -200 801 -199 760 -116 911 -230 834 -236 909 -308Z',gold,ink,13)
      star(549,65,54,gold,ink,11)
      star(549,65,25,light)
      star(790,199,57,ice,jade,8)
      c.restore()
    }
    c.save()
    c.translate(1024,512)
    path('M 0 -303 L 99 -189 0 -66 -99 -189Z',berry,ink,19)
    path('M 1 -299 L -62 -155 -5 -165 -39 -71 77 -218 21 -203 72 -298Z',gold,ink,14)
    path('M 12 -284 L -34 -175 1 -189 49 -284Z',light)
    const jaw='M -139 166 L 0 91 139 166 133 257 72 310 -72 310 -133 257Z'
    path(jaw,skin,ink,31)
    path(jaw,'#ffb276',gold,13)
    path('M -20 144 L -4 155 19 149',null,'#b75a3a',8)
    path('M -94 181 Q -5 209 91 172 Q 73 261 -23 254 Q -75 248 -94 181Z',ink)
    path('M -77 193 Q 6 217 74 187 L 55 221 Q -12 244 -63 218Z','#fffdeb')
    path('M -31 274 H 27',null,'#bd603f',8)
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
      path('M 60 224 L 204 136 150 226 208 210 90 325Z',teal,ink,14)
      path('M 112 225 L 181 166 148 220Z',ice)
      star(155,377,34,light,plum,7)
      c.restore()
    }
    path('M -256 501 H 256',null,plum,19)
    oval(0,236,134,135,ink)
    oval(0,236,119,121,teal)
    oval(0,236,105,107,jade)
    const flash='M 8 76 L -88 264 -5 250 -65 404 102 193 24 209 98 76Z'
    path(flash,gold,ink,27)
    path(flash,gold,light,9)
    path('M 24 104 L -56 239 -14 230 71 104Z',light)
    star(0,441,21,light)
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
  function bolt(color,x,y,z,size,dir=1){
    const flash=new T.Shape()
    flash.moveTo(.08,1)
    for (const [u,v] of [[-.61,-.1],[-.05,-.04],[-.4,-1],[.64,.29],[.12,.19],[.67,1]])
      flash.lineTo(u*dir,v)
    flash.closePath()
    const g=new T.ExtrudeGeometry(flash,{depth:.13,bevelThickness:.04,bevelSize:.035,bevelSegments:1})
    add(g,color,x,y,z,size,size,size)
  }
  function finish(){
    const g=new T.BufferGeometry()
    for(const [name,array] of [['position',positions],['normal',normals],['color',colors]])
      g.setAttribute(name,new T.Float32BufferAttribute(array,3))
    node.add(new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:23,specular:0x17101a})))
    return node
  }
  return {node,orb,band,badge,bolt,finish}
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
      const x=u*(.285+v*(.13+.055*lift))+.029*wave*v*v
      const y=.435-v*(.635-.158*lift)+v*v*(.037*u*u+.015*Math.cos(8*u)+.04*lift*wave)
      const z=-.145-.07*Math.sin(v*Math.PI)-v*(.22+.31*lift)+.028*Math.cos(12*u)+v*.027*wave
      position.setXYZ(i,x,y,z)
    }
    position.needsUpdate=true
    geometry.computeVertexNormals()
  }
}

function makeHead(parent){
  const head=joint(parent,0,.822,.01)
  const open=mask(false), shut=mask(true)
  const sphere=new T.SphereGeometry(1,52,36)
  sphere.rotateY(-Math.PI/2).scale(.41,.402,.38)
  const {position}=sphere.attributes
  for(let i=0;i<position.count;i++){
    const y=position.getY(i)
    const cheek=1+.156*Math.exp(-Math.pow((y+.269)*7.8,2))
    position.setX(i,position.getX(i)*cheek)
    position.setZ(i,position.getZ(i)*cheek)
  }
  sphere.computeVertexNormals()
  const maskMesh=new T.Mesh(sphere,new T.MeshPhongMaterial({map:open,specular:0x191a20,shininess:32}))
  head.node.add(maskMesh)
  for(const s of [-1,1]){
    head.orb(skin,s*.403,-.064,.004,.056,.085,.052)
    head.orb(ink,s*.376,.116,.027,.062,.109,.06,-.1,0,-s*.48)
    head.bolt(ink,s*.388,.14,.049,.122,s)
    head.bolt(gold,s*.388,.14,.069,.107,s)
    head.bolt(gold,s*.388,.14,.027,.107,s)
  }
  head.finish()
  return (t,pace,run,air,win)=>{
    const blink=t%4.72
    maskMesh.material.map=(blink>4.55&&blink<4.69) ? shut : open
    head.node.rotation.set(-.13*run-.07*air-.1*win+.014*Math.sin(3*t),
      .085*Math.sin(1.34*t)*(1-run)-.105*run*Math.sin(pace),
      .03*Math.sin(1.76*t)+.043*run*Math.cos(pace))
  }
}

function makeLeg(parent,s){
  const leg=joint(parent,.127*s,0,0)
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
  leg.finish().scale.set(1.123,1,1.07)
  return (angle,bend)=>{
    leg.node.rotation.x=angle
    boot.node.rotation.x=bend
  }
}

function makeArm(parent,s){
  const arm=joint(parent,.281*s,.408,.008)
  arm.orb(skin,0,-.11,0,.109,.153,.115)
  arm.orb(skin,0,-.024,0,.132,.115,.132)
  arm.orb('#e6975e',0,-.118,.048,.103,.101,.084)
  arm.band(ink,-.08,.125,.117,.044,1.16)
  arm.band(gold,-.067,.126,.128,.021,1.13)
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
  fist.finish().scale.set(1.23,1.14,1.22)
  return (swing,run,air,win,t)=>{
    arm.node.rotation.x=swing-.17-.19*air
    arm.node.rotation.z=s*(.31+.08*run+.91*air+2.19*win+.065*Math.sin(t*3.2))
    fist.node.rotation.x=-.58-.37*run+.38*air+.27*win
  }
}

export function makeHero(){
  const root=new T.Group()
  root.name='El Rayo'
  const hips=new T.Group()
  root.add(hips)
  const body=joint(hips,0,0,0)
  body.orb(ink,0,.066,0,.237,.153,.17)
  body.band(teal,.271,.339,.168,.327,.646)
  body.band(jade,.147,.222,.218,.092,.845)
  body.band(gold,.143,.225,.225,.068,.87)
  body.orb(ink,0,.143,.191,.089,.072,.023)
  body.badge(light,0,.145,.212,.058)
  body.orb(berry,0,.439,-.055,.33,.088,.194)
  for(const s of [-1,1]){
    body.orb(ink,.195*s,.345,.124,.063,.134,.047,0,0,-s*.62)
    body.orb(gold,.165*s,.348,.149,.024,.109,.036,0,0,-s*.62)
  }
  body.orb(ink,0,.327,.178,.126,.117,.042)
  body.bolt(gold,0,.321,.221,.111)
  body.bolt(light,0,.321,.239,.074)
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
