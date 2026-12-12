// Read the frame immediately after the WebGL render. Controls and dialogs
// are separate DOM elements and never become part of the postcard.
export function postcard(world,subtitle){
  const paper=document.createElement('canvas');
  const w=world.width,h=world.height,d=Math.min(w,h),border=Math.round(.025*d);
  paper.width=w+2*border;paper.height=h+Math.round(.26*d);
  const ctx=paper.getContext('2d');
  ctx.fillStyle='#fff7df';ctx.fillRect(0,0,paper.width,paper.height);
  ctx.drawImage(world,border,border);
  const colors=['#ce265a','#078486','#f6a731','#5e387c'];
  for(let i=0;i<36;i++){
    ctx.fillStyle=colors[i%4];
    ctx.fillRect(border+w*i/36,h+border,w/36+.6,d*.011);
  }
  ctx.textAlign='center';ctx.fillStyle='#24354b';
  ctx.font='bold '+Math.round(d*.091)+'px Georgia,serif';
  ctx.fillText('Tlalmanalco',paper.width/2,h+d*.144);
  ctx.fillStyle='#176368';ctx.font='600 '+Math.round(d*.035)+'px system-ui,sans-serif';
  ctx.fillText(subtitle+'  ·  Nico’s World',paper.width/2,h+d*.217,w*.93);
  const result=new Image();result.src=paper.toDataURL('image/png');
  return result;
}
