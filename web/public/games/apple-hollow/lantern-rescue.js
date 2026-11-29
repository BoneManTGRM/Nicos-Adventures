(() => {
  'use strict';
  const nests = [
    {x:340, y:145, name:'Pip', color:'#ffcd71'},
    {x:800, y:238, name:'Fern', color:'#99f8bb'},
    {x:1240, y:105, name:'Luma', color:'#e3b3ff'},
  ];
  const gates = [{x:565,y:190},{x:1030,y:165},{x:1460,y:205}];
  const village = {x:1740,y:252};
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  function expedition({sound,spark,say,onFinish}){
    let count=0, elapsed=0, clearing=0, launch=1, streak=0, bestStreak=0, clears=0, done=false;
    const flock=[], seeds=[], rings=gates.map(p=>({...p,passed:false}));
    function objective(){return count<3?nests[count]:village;}
    function useEye(hero){
      const nest=nests[count];
      if(nest && distance(hero,nest)<104){
        flock.push({...nest});count++;sound('rescue');spark(nest.x,nest.y,nest.color,28);
        say(nest.name+' is following you! '+(count===3?'Lead everyone to the lit village.':'Follow the lantern to the next nest.'),3);
      }else say(nest?'Fly to the glowing nest, then tap Third eye.':'Fly into the village lanterns!',2);
      clearing=1.3;
    }
    function slash(hero){
      for(const seed of seeds)if(!seed.gone&&distance(hero,seed)<96){
        seed.gone=true;clears++;spark(seed.x,seed.y,'#ffd785',18);sound('cut');
      }
    }
    function update(dt,hero){
      if(done)return;
      elapsed+=dt;clearing=Math.max(0,clearing-dt);launch-=dt;
      let leader=hero;
      flock.forEach((bird,i)=>{
        const f=1-Math.exp(-dt*5);
        bird.x+=(leader.x-hero.face*34-bird.x)*f;
        bird.y+=(leader.y-7+Math.sin(elapsed*5+i)*4-bird.y)*f;leader=bird;
      });
      if(launch<=0 && hero.x>380 && hero.x<1570){
        launch=2.6;seeds.push({x:hero.x+255,y:hero.y-12,age:0,gone:false});
      }
      for(const seed of seeds){
        seed.age+=dt;seed.x-=112*dt;seed.y+=Math.sin(seed.age*4)*30*dt;
        if(!seed.gone&&distance(hero,seed)<30){
          seed.gone=true;
          if(clearing>0){clears++;spark(seed.x,seed.y,'#a9ffcf');}
          else{elapsed+=2;streak=0;spark(hero.x,hero.y,'#e8a2bf');say('Burr! +2 seconds. Slash it or fly around.',1.5);}
        }
      }
      for(let i=seeds.length-1;i>=0;i--)if(seeds[i].gone||seeds[i].age>6)seeds.splice(i,1);
      for(const ring of rings)if(!ring.passed && distance(hero,ring)<43){
        ring.passed=true;bestStreak=Math.max(bestStreak,++streak);sound('gate');spark(ring.x,ring.y,'#ffe393',24);
      }
      if(count===3&&distance(hero,village)<75){
        done=true;const time=Math.max(1,Math.round(elapsed)), medals=1+Number(rings.every(r=>r.passed))+Number(bestStreak===3&&time<=36);
        let best=time;try{const old=Number(localStorage.getItem('apple-hollow-lantern-best'));best=old>0?Math.min(time,old):time;localStorage.setItem('apple-hollow-lantern-best',String(best));}catch{}
        onFinish({time,best,medals,clears,rings:rings.filter(r=>r.passed).length});
      }
    }
    function draw(g,hero,t,cam,width,art){
      const {dot,line,img}=art;
      // Each hatchling shares the village dragons' portrait art and carries its own lantern.
      function hatch(p,i,size){
        const bob=Math.sin(t*5+i)*3;
        img('hatch'+i,p.x-size/2,p.y-size/2+bob,size,size);
        dot(p.x+size*.27,p.y+size*.19+bob,5,p.color);
      }
      g.save();
      for(const ring of rings)if(!ring.passed){
        g.strokeStyle='#744618';g.lineWidth=8;g.beginPath();g.ellipse(ring.x,ring.y,23,38,0,0,Math.PI*2);g.stroke();
        g.strokeStyle='#ffdf80';g.lineWidth=3;g.stroke();
        for(let i=0;i<6;i++){let a=t+i*Math.PI/3;dot(ring.x+23*Math.cos(a),ring.y+38*Math.sin(a),2,'#fff7bf');}
      }
      for(let i=count;i<nests.length;i++){
        const p=nests[i];line(p.x-32,p.y+20,p.x+30,p.y+20,'#71472d',7);hatch(p,i,49);
        if(i===count){g.strokeStyle=p.color;g.lineWidth=2;g.beginPath();g.arc(p.x,p.y,33+3*Math.sin(t*4),0,7);g.stroke();}
      }
      for(const s of seeds){
        g.save();g.translate(s.x,s.y);g.rotate(t*3);for(let i=0;i<8;i++){g.rotate(Math.PI/4);line(0,0,18,0,'#e89ab6',3);}dot(0,0,10,'#73334e');dot(-2,-2,4,'#ffd2da');g.restore();
      }
      for(let i=0;i<3;i++){const xx=village.x+(i-1)*49;img('home',xx-49,226+(i%2)*13,99,130);dot(xx,277,4+Math.sin(t+i),'#ffe8a7');}
      flock.forEach((b,i)=>hatch(b,i,42));
      if(clearing){g.strokeStyle='#b8ffd8';g.lineWidth=3;g.beginPath();g.arc(hero.x,hero.y,46,0,7);g.stroke();}
      const goal=objective(),near=distance(hero,goal)<104;
      const sx=Math.max(cam+70,Math.min(cam+width-75,goal.x)),sy=Math.max(65,goal.y-49);
      g.font='bold 13px system-ui';g.textAlign='center';
      const label=count===3?'Village lanterns':near?'Tap Third eye':goal.name+'’s nest';
      const caption=(goal.x<sx-18?'◀ ':'')+label+(goal.x>sx+18?' ▶':'');
      const pill=g.measureText(caption).width+16;g.fillStyle='#17332f';g.beginPath();g.roundRect(sx-pill/2,sy-13,pill,21,8);g.fill();g.fillStyle='#fff1bb';g.fillText(caption,sx,sy+2);g.restore();
    }
    return {update,draw,slash,useEye,status:()=>count+'/3 hatchlings · '+Math.floor(elapsed)+'s · '+rings.filter(r=>r.passed).length+'/3 rings'};
  }
  window.LanternRescue={expedition};
})();
