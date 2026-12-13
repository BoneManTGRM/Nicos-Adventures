(() => {
  'use strict';
  const nests = [
    {x:340, y:145, name:'Pip', color:'#ffcd71'},
    {x:2080, y:248, name:'Fern', color:'#99f8bb'},
    {x:3720, y:112, name:'Luma', color:'#e3b3ff'},
  ];
  const gates = [[565,190],[1030,130],[1460,247],[2370,190],[2750,112],[3210,210],[4000,222],[4430,272],[4810,145]];
  const village = {x:5120,y:244};
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const goldTime=65;
  function expedition({sound,spark,say,onFinish,mode='easy'}){
    let count=0, elapsed=0, clearing=0, launch=1, hits=0, clears=0, done=false, swinging=0;
    const adventure=mode==='adventure';
    const flock=[], seeds=[], rings=gates.map(([x,y])=>({x,y,passed:false}));
    function objective(){return nests[count]||village;}
    function useEye(hero){
      const nest=nests[count];
      if(nest && distance(hero,nest)<104){
        flock.push({...nest});count++;sound('rescue');spark(nest.x,nest.y,nest.color,28);
        say(nest.name+' is following you! '+(count===3?'Lead everyone to the village.':'Follow the next lantern.'),2);
      }else say(nest?'Fly to the glowing nest and tap Third eye.':'Fly into the village lanterns!',2);
      clearing=1.3;
    }
    function cut(hero){
      for(const seed of seeds)if(!seed.gone&&distance(hero,seed)<96){
        seed.gone=true;clears++;spark(seed.x,seed.y,'#ffd785',18);sound('cut');
      }
    }
    function slash(hero){swinging=.32;cut(hero);}
    function update(dt,hero){
      if(done)return;
      elapsed+=dt;clearing=Math.max(0,clearing-dt);launch-=dt;
      let leader=hero;
      flock.forEach((bird,i)=>{
        const f=1-Math.exp(-dt*5);
        bird.x+=(leader.x-hero.face*34-bird.x)*f;
        bird.y+=(leader.y-7+Math.sin(elapsed*5+i)*4-bird.y)*f;leader=bird;
      });
      // Warn at a fixed altitude, never track a moving dragon or interrupt a nest call.
      if(launch<=0 && hero.x>380 && hero.x<village.x-300 && distance(hero,objective())>145){
        launch=adventure?2.7:3.5;
        const dir=hero.face||1;
        seeds.push({x:hero.x+dir*355,dir,y:Math.max(76,hero.y-12),age:0,gone:false});
      }
      for(const seed of seeds){
        seed.age+=dt;seed.x-=seed.dir*(adventure?118:88)*dt;seed.y+=Math.sin(seed.age*4)*30*dt;
      }
      if(swinging>0){cut(hero);swinging-=dt;}
      for(const seed of seeds){
        if(!seed.gone&&distance(hero,seed)<30){
          seed.gone=true;
          if(clearing>0){clears++;spark(seed.x,seed.y,'#a9ffcf');}
          else{elapsed+=2;hits++;sound('hit');spark(hero.x,hero.y,'#e8a2bf');say('Burr! +2 seconds. Slash or dodge.',1.4);}
        }
      }
      for(let i=seeds.length-1;i>=0;i--)if(seeds[i].gone||seeds[i].age>6)seeds.splice(i,1);
      for(const ring of rings)if(!ring.passed && distance(hero,ring)<(adventure?43:52)){
        ring.passed=true;sound('gate');spark(ring.x,ring.y,'#ffe393',24);
      }
      if(count===nests.length&&distance(hero,village)<75){
        done=true;
        const time=Math.max(.1,Math.ceil(elapsed*10)/10), collected=rings.filter(r=>r.passed).length;
        const medals=collected===rings.length&&time<=goldTime&&!hits ? 3 : collected>=6 ? 2 : 1;
        // Leave the original 1740-unit record untouched. Each pace gets a fair comparison.
        const key='apple-hollow-lantern-best-long-v1-'+(adventure?'adventure':'easy');
        let best=time;
        try{
          const old=Number(localStorage.getItem(key));
          if(Number.isFinite(old)&&old>0)best=Math.min(time,old);
          localStorage.setItem(key,String(best));
        }catch{}
        onFinish({time,best,medals,clears,rings:collected,hits});
      }
    }
    function draw(g,hero,t,cam,width,art){
      const {dot,line,img}=art;
      const visible=x=>x>=cam-100&&x<=cam+width+100;
      function hatch(p,i,size){
        const bob=Math.sin(t*5+i)*3;
        img('hatch'+i,p.x-size/2,p.y-size/2+bob,size,size);
        dot(p.x+size*.27,p.y+size*.19+bob,5,p.color);
      }
      g.save();
      for(const ring of rings)if(!ring.passed&&visible(ring.x)){
        g.strokeStyle='#744618';g.lineWidth=8;g.beginPath();g.ellipse(ring.x,ring.y,28,40,0,0,Math.PI*2);g.stroke();
        g.strokeStyle='#ffdf80';g.lineWidth=3;g.stroke();
        for(let i=0;i<6;i++){let a=t+i*Math.PI/3;dot(ring.x+28*Math.cos(a),ring.y+40*Math.sin(a),2,'#fff7bf');}
      }
      for(let i=count;i<nests.length;i++){
        const p=nests[i];if(!visible(p.x))continue;
        line(p.x-32,p.y+20,p.x+30,p.y+20,'#71472d',7);hatch(p,i,49);
        if(i===count){g.strokeStyle=p.color;g.lineWidth=2;g.beginPath();g.arc(p.x,p.y,33+3*Math.sin(t*4),0,7);g.stroke();}
      }
      for(const s of seeds){
        const bx=Math.max(cam+20,Math.min(cam+width-20,s.x));
        if(bx!==s.x){
          if((s.x-hero.x)*s.dir>0){
            dot(bx,s.y,13,'#512234');g.font='bold 16px system-ui';g.fillStyle='#ffe287';g.textAlign='center';g.fillText('!',bx,s.y+5);
          }
        }else if(window.HollowHazards)window.HollowHazards.draw(g,'pod',s.x,s.y,21,t,s.x<1800?0:s.x<3100?1:2,t*3,false);
        else{
          g.save();g.translate(s.x,s.y);g.rotate(t*3);for(let i=0;i<8;i++){g.rotate(Math.PI/4);line(0,0,18,0,'#e89ab6',3);}dot(0,0,10,'#73334e');dot(-2,-2,4,'#ffd2da');g.restore();
        }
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
    return {update,draw,slash,useEye,status:()=>count+'/3 saved · '+Math.floor(elapsed)+'s · '+rings.filter(r=>r.passed).length+'/'+rings.length+' rings'};
  }
  window.LanternRescue={expedition,goldTime,ringCount:gates.length};
})();
