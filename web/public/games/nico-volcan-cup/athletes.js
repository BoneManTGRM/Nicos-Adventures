// Use the very same atlas crops as Battle. A sport positions a pose by its
// feet and the center of its bounding box, then attaches equipment to it.
import {rects} from './frames.js';

export function drawAthlete(c,player,{x,y,height,dir=1,pose=0}) {
  if(!player?.sheet)return null;
  const source=rects[player.id][pose];
  const w=height*source[2]/source[3];
  c.save();
  c.translate(x,y);
  c.scale(dir,1);
  for(const [radius,opacity] of [[.61,.24],[.44,.38]]){
    c.beginPath();
    c.ellipse(0,-2,w*radius,height*radius*.11,0,0,Math.PI*2);
    c.fillStyle='rgba(8,5,30,'+opacity+')';
    c.fill();
  }
  c.drawImage(player.sheet,...source,-w/2,-height,w,height);
  c.restore();
  return {x:x-w/2,y:y-height,w,h:height};
}

// Show the matchup while the bigger illustrations arrive. This also keeps
// questions playable if a previously uncached sheet is unavailable offline.
export function drawMatchup(c,ids,faces) {
  c.save();
  c.fillStyle='#101335';
  c.fillRect(0,0,1200,675);
  for(let side=0;side<2;side++){
    c.save();
    if(side){c.translate(1200,0);c.scale(-1,1)}
    c.beginPath();
    c.moveTo(0,0);c.lineTo(650,0);c.lineTo(538,675);c.lineTo(0,675);
    c.closePath();
    c.clip();
    if(faces){
      const d=faces.naturalWidth/4, id=ids[side];
      c.drawImage(faces,d*(id%4),d*Math.floor(id/4),d,d,-10,0,675,675);
    } else {
      c.fillStyle=side?'#811a48':'#16499b';
      c.fillRect(0,0,670,675);
    }
    c.restore();
  }
  c.translate(600,345);
  c.transform(1,0,-.16,1,0,0);
  c.font='700 154px Dash,Impact,sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.strokeStyle='#101335';c.lineWidth=26;c.strokeText('VS',0,0);
  c.fillStyle='#ffdc32';c.fillText('VS',0,0);
  c.restore();
}
