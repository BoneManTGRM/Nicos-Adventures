// Approximate effective gravity in m/s². Giant planets use a cloud-level reference.
// https://nssdc.gsfc.nasa.gov/planetary/factsheet/
// https://nssdc.gsfc.nasa.gov/planetary/factsheet/galileanfact_table.html
export const worlds = [
  { en:"Earth", es:"Tierra", g:9.81, colors:["#1778ee","#8be654","#2266bc"] },
  { en:"Moon", es:"Luna", g:1.62, colors:["#e0e4fa","#898ec2","#b1b6db"] },
  { en:"Mars", es:"Marte", g:3.71, colors:["#ffad55","#bd3c24","#e47443"] },
  { en:"Mercury", es:"Mercurio", g:3.70, colors:["#dad0b9","#877366","#c39668"] },
  { en:"Venus", es:"Venus", g:8.87, colors:["#ec9d32","#ffd572","#fff4c9"] },
  { en:"Jupiter", es:"Júpiter", g:23.1, colors:["#d4965e","#fff2cf","#b94727"] },
  { en:"Saturn", es:"Saturno", g:9.0, colors:["#e0a457","#ffe69f","#e07d3f"] },
  { en:"Uranus", es:"Urano", g:8.7, colors:["#32c8cf","#9bfff2","#5cdaee"] },
  { en:"Neptune", es:"Neptuno", g:11.0, colors:["#3970ff","#789fff","#2646df"] },
  { en:"Pluto", es:"Plutón", g:.62, colors:["#db9861","#935033","#ffe0ab"] },
  { en:"Io", es:"Ío", g:1.80, colors:["#ffc34e","#b6451f","#ffea70"] },
  { en:"Europa", es:"Europa", g:1.31, colors:["#fff4db","#afd2df","#e1ad87"] },
  { en:"Titan", es:"Titán", g:1.35, colors:["#ea8328","#ffb846","#ffc850"] },
  { en:"Ganymede", es:"Ganímedes", g:1.43, colors:["#bda591","#815d46","#ceb596"] },
] as const;

export const isGiant = (world:number) => world>=5 && world<=8;

// For a jump, 'amount' is the shared vertical launch speed. For a drop it is height.
// Peak height and flight time are measured from the bottom of each object.
export function trajectory(jump:boolean, amount:number, g:number) {
  const peak = jump ? amount * amount / (2 * g) : amount;
  const hit = jump ? 2 * amount / g : Math.sqrt(2 * amount / g);
  return {peak, hit, g, jump, amount};
}

export function position(path:ReturnType<typeof trajectory>, time:number, springy:boolean) {
  const {hit, g, jump, amount} = path;
  if (time < hit) {
    const altitude = (jump ? amount*time : amount) - .5*g*time*time;
    return { altitude: Math.max(0,altitude), sinceHit:Infinity };
  }
  // Identical springy balls rebound with 60% of the impact speed.
  let t = time - hit;
  if (springy && !jump) {
    for (let rise = hit*.6; rise > .04; rise *= .6) {
      if (t < 2*rise) return { altitude:g*t*(rise - t/2), sinceHit:t };
      t -= 2*rise;
    }
  }
  return { altitude:0, sinceHit:t };
}
