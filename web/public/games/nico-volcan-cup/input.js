// Only answer selections enter the match. Gamepad edges prevent holding a button
// through the animation from answering the next question.
export class Controls {
  constructor(onMenu, answer) {
    this.playing=this.dual=false;
    this.onMenu=onMenu;
    this.answer=answer;
    this.held=new Set();
    this.pads=[null,null];
    window.addEventListener('keydown',e=>{
      if(!this.playing || e.metaKey || e.altKey || e.ctrlKey || e.isComposing || e.repeat)return;
      if(e.key==='Escape'||e.code==='KeyP') {
        e.preventDefault();
        onMenu('pause');
        return;
      }
      const key=e.key.toLowerCase();
      if(!this.dual && (key==='arrowleft'||key==='arrowright')) {
        e.preventDefault();
        onMenu(key.slice(5));
        return;
      }
      const first='123'.indexOf(key), second='jkl'.indexOf(key);
      if(first>=0||second>=0) {
        e.preventDefault();
        answer(first>=0 ? 0 : Number(this.dual),Math.max(first,second));
      }
    });
  }
  poll() {
    if(document.hidden || !navigator.getGamepads)return;
    let pads;
    try {pads=navigator.getGamepads()} catch {return}
    const held=new Set();
    for(let i=0;i<2;i++)if(!pads[this.pads[i]]?.connected)this.pads[i]=null;
    for(const pad of pads){
      if(!pad?.connected)continue;
      if(!this.pads.includes(pad.index)){
        const i=this.pads.indexOf(null);
        if(i>=0)this.pads[i]=pad.index;
      }
      const side=this.dual?this.pads.indexOf(pad.index):0;
      if(side<0)continue;
      const down=i=>pad.buttons[i]?.pressed||pad.buttons[i]?.value>.55;
      const [x,y]=pad.axes;
      const buttons=[down(0),down(1),down(2),down(9),down(14)||x<-.5,down(15)||x>.5,down(12)||y<-.5,down(13)||y>.5];
      buttons.forEach((on,i)=>{
        if(!on)return;
        const id=pad.index+'-'+i;
        held.add(id);
        if(this.held.has(id))return;
        if(this.playing && i<3)this.answer(side,i);
        else if(!this.playing || i===3 || (!this.dual && (i===4 || i===5)))this.onMenu(['ok','back','switch','pause','left','right','up','down'][i]);
      });
    }
    this.held=held;
  }
}
