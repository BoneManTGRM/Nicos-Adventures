// A second finger may get a pointerdown but no click while the thumb on
// the joystick is captured. Act on contact, keeping keyboard activation.
export function bindJump(button,jump){
  button.onpointerdown=e=>{
    if(e.button!==0)return;
    e.preventDefault();
    jump();
  };
  button.onclick=e=>{
    if(e.detail===0)jump();
  };
}
