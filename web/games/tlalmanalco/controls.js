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

// The second impulse is earned in the balloon race. The ground solver
// still checks the same streets, railings and bridge edges on both jumps.
export function leap(actor,unlocked){
  const airborne=!!(actor.vy||actor.jump);
  if(airborne&&(!unlocked||actor.skyJump||actor.jump<.09))return false;
  actor.skyJump=airborne;
  actor.pose=0;
  actor.vy=airborne?6.15:6.75;
  return true;
}
