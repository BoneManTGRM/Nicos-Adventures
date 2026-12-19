// Normalized coordinates, deterministic particles. Motion is illustrative.
export function stormFrame(c:CanvasRenderingContext2D,img:HTMLImageElement,m:number,a:number,b:number,t:number){
  const {sin,cos,PI,max}=Math;
  const rand=(n:number)=>{const v=sin(n*127.1+37)*43758;return v-Math.floor(v)};
  const mod=(v:number,n:number)=>((v%n)+n)%n;
  const x0=m%2*768+2,y0=Math.floor(m%4/2)*512+2;
  const background=()=>c.drawImage(img,x0,y0,764,508,0,0,768,512);
  function line(x:number,y:number,u:number,v:number,w:number,color:string){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  c.save();background();c.lineCap="round";
  if(m===1){
    // Rotate the inner cloud field around the eye; blend into the outer bands.
    c.save();c.translate(388,236);
    const s=.82+b*.004;
    c.beginPath();c.arc(0,0,182,0,PI*2);c.clip();
    c.rotate(-t*a*.00075);c.scale(s,s);c.translate(-388,-236);background();c.restore();
    for(let i=0;i<220;i++){
      const r=22*s+rand(i)*307,theta=rand(i+1)*6.28-t*a/(260+r*4)-r*.009;
      c.beginPath();c.arc(388,236,r,theta,theta+.04+rand(i+3)*.24);
      c.strokeStyle=i%3?"#e0fcff84":"#24578955";c.lineWidth=1+rand(i+4)*2;c.stroke();
    }
  }
  if(m===0){
    for(let i=0;i<1050;i++){
      const h=mod(rand(i)+t*(.035+a*.00013),1),r=(19+78*h**3+78*Math.exp(-h*14))*(.5+b*.011)*(.6+rand(i+11));
      const q=t*a*.012+rand(i+19)*PI*2+h*9;
      if(sin(q)<0&&r<60)continue;
      const x=365+27*h+r*cos(q),y=405-260*h+sin(q)*r*.17;
      line(x,y,x-sin(q)*r*.13,y-1+cos(q)*r*.024,rand(i+7)*2.7+.35,i%4?"#ffe6b84a":"#261d20a3");
    }
  }
  if(m===2){
    for(let i=0;i<110;i++){
      const y=rand(i)*490,x=mod(rand(i+45)*1000+t*a*(1.5+rand(i+11)*3)+b*.65*sin(t*2),1000)-170;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+a*.5,y+sin(t+i)*b*.25,x+a,y-8);
      c.strokeStyle=i%5?"#fffbdc6b":"#fbae46b3";c.lineWidth=.6+rand(i+7)*2;c.stroke();
    }
  }
  if(m===4||m===6){
    const river=m===4, level=river?max(0,a-b)/120:(a+b)/800;
    const y=(river?389:329)-level*200,amp=river?3:9+level*13;
    for(let k=0;k<4;k++){
      c.beginPath();c.moveTo(0,512);
      for(let x=0;x<=775;x+=5)c.lineTo(x,y+k*16+amp*(sin(x*.024+t*2+k)*.63+sin(x*.067-t*3+k)*.37));
      c.lineTo(775,512);c.closePath();
      c.fillStyle=["#5b92a6ad","#1d6280a0","#12425e79","#103b5166"][k];c.fill();
    }
    for(let i=0;i<160;i++){
      const x=mod(rand(i)*860+t*(22+80*level),860)-60,v=y+12+(510-y)*rand(i+75)+sin(t*3+i)*4;
      line(x,v,x+rand(i+3)*43,v+sin(t+i)*3,1+rand(i+2)*2,"#d0f7ff65");
    }
    c.setLineDash([10,9]);line(0,river?389:329,768,river?389:329,2,"#ffde83");c.setLineDash([]);
  }
  if(m===3||m===4){
    for(let i=0;i<a*4;i++){
      const v=rand(i)*.8+.3,dx=m===3?b*.21:4;
      const x=mod(rand(i+11)*820-t*dx*24*v,820),y=mod(rand(i+17)*560+t*590*v,560)-40;
      line(x,y,x-dx*v,y+26*v,1.5*v,"#d6efff81");
    }
    if(m===3){
      const glow=c.createRadialGradient(398,166,2,398,166,230);
      glow.addColorStop(0,"#fff7ff94");glow.addColorStop(1,"#c296ff00");
      c.globalAlpha=.42+.37*sin(t*1.7);c.fillStyle=glow;c.fillRect(0,0,768,512);
    }
  }
  if(m===5||m===7){
    const density=(m===5?b:a)/100,wind=m===5?a:b;
    c.fillStyle="rgba(222,235,244,"+density*(m===5 ? .55:.78)+")";c.fillRect(0,0,768,512);
    for(let i=0;i<14;i++){
      const x=mod(rand(i)*1500+t*wind*(.5+rand(i+4)),1500)-360,y=rand(i+14)*512;
      const mist=c.createRadialGradient(x,y,0,x,y,330);
      mist.addColorStop(0,"rgba(241,247,255,"+density*.32+")");mist.addColorStop(1,"#e7f5ff00");
      c.fillStyle=mist;c.fillRect(x-330,y-330,660,660);
    }
    if(m===5)for(let i=0;i<density*820;i++){
      const s=.28+rand(i)*1.4;
      const x=mod(rand(i+1)*820-t*wind*3*s+sin(t+i)*14,820),y=mod(rand(i+7)*530+t*86*s,530);
      line(x,y,x-wind*.1*s,y+4*s,s*2,"#ffffffe0");
    }
  }
  c.restore();
}
