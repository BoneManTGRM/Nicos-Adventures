import { memo, useId } from "react";

export const WorldPortrait = memo(function WorldPortrait({ name, colors }: { name:string; colors:readonly string[] }) {
  const id = useId();
  const [base, accent, detail] = colors;
  const ring = name === "Saturn" || name === "Uranus";
  const ellipse = <ellipse rx="46" ry="10" fill="none" stroke={accent} strokeWidth="5" />;
  return <svg viewBox="-50 -50 100 100" aria-hidden="true">
    <defs>
      <clipPath id={id+'rim'}><circle r="39"/></clipPath>
      <radialGradient id={id+'light'} cx=".26" cy=".22" r=".82">
        <stop stopColor="white" stopOpacity=".52"/>
        <stop offset=".48" stopColor="#fff" stopOpacity="0"/>
        <stop offset=".88" stopColor="#130c42" stopOpacity=".44"/>
        <stop offset="1" stopColor="#130c42" stopOpacity=".72"/>
      </radialGradient>
    </defs>
    {ring && <g transform={name==="Saturn"?"rotate(-22)":"rotate(64)"}>{ellipse}</g>}
    <g transform={ring?"scale(.8)":undefined}>
      <circle r="39" fill={base}/>
      <g clipPath={`url(#${id}rim)`}>
        {name === "Earth" ? <>
          <path fill={accent} d="M-40-12l26-28 8 6-10 9 3 9-13 8 11 12-4 2-14-10ZM-19 5l12 3 9 7-11 9-5 10-3-11-5-8ZM3-29l14-9 23 20-7 18-7-11-9 6 13 12-12 19-6-14-7-3-3-13 10-6-8-3-6 1Z"/>
          <path fill="#fff" d="M-28-27Q-5-31 24-29L7-45h-16ZM-10 34L26 31 2 46Z"/>
          <path d="M-33-16q18-8 28-3M-30 14q15-5 20 0M8 2q13 4 31-1" stroke="white" strokeWidth="3.5" strokeLinecap="round" opacity=".85" fill="none"/>
        </> : ["Jupiter","Saturn","Neptune","Uranus","Venus"].includes(name) ? (
          <g transform={name==="Uranus"?"rotate(64)":"rotate(-18)"} fill="none">
            {[-34,-26,-15,-7,1,12,21,30].map((y,i) =>
              <path key={y} d={`M-42 ${y}q35 ${i%2?8:5} 84 -1`} stroke={i%3?accent:detail} strokeWidth={i%2?5:9} opacity={i%3===0?.6:.87}/>)}
            {name==="Jupiter" && <ellipse cx="12" cy="13" rx="14" ry="7" stroke="#ffefb0" strokeWidth="3" fill="#b94621"/>}
            {name==="Neptune" && <ellipse cx="-12" cy="-5" rx="11" ry="6" fill="#323896"/>}
          </g>
        ) : <>
          <path d="M-45-10Q-30-26-7-11T29-23L45-2Q31 2 14 0T-21 12L-40 16Z" fill={detail} opacity=".69"/>
          {[[15,19,8],[-13,-23,7],[23,-10,13],[-21,2,10],[-8,22,5],[4,-5,6]].map(([x,y,r])=>
            <circle key={x} cx={x} cy={y} r={r} fill={accent} opacity=".85"/>)}
          {name==="Europa" && <path d="M-35-22L2-8 18 18 8 42M-33 25L-13-4 19-36M-42 0Q-11 19 47 2" fill="none" stroke="#a24f21" strokeWidth="2"/>}
          {name==="Pluto" && <path d="M-3-3C2-20 37-15 14 12L-6 29C-22 14-31-24-3-3Z" fill="#fff0d0"/>}
          {name==="Mars" && <path d="M-30-30L-7-24 8-32 34-29 0-50Z" fill="white"/>}
        </>}
      </g>
      <circle r="39" fill={`url(#${id}light)`} stroke={accent} strokeWidth="1.5"/>
    </g>
    {ring && <g transform={name==="Saturn"?"rotate(-22)":"rotate(64)"}>
      <path d="M-46 0a46 10 0 0 0 92 0" fill="none" stroke={accent} strokeWidth="5"/>
      <path d="M-46 0a46 10 0 0 0 92 0" fill="none" stroke="white" strokeWidth="1.6"/>
    </g>}
  </svg>;
});

export const objects = [
  ["Tennis", "Tenis"],
  ["Basketball", "Básquet"],
  ["Feather", "Pluma"],
  ["Robot", "Robot"],
] as const;

export const Projectile = memo(function Projectile({ kind }: { kind:number }) {
  if (kind === 3) return <g stroke="#162642" strokeWidth="2.5" strokeLinejoin="round">
    <path d="M-12 14h23M0-12v-8M-22 5l-7-9m51 9 7-10" fill="none" strokeWidth="5" strokeLinecap="round"/>
    <circle cy="-20" r="4" fill="#ff7c51"/>
    <path fill="#fff4d7" d="M-15 9v10h8l3-10h7l4 10h8V9Z"/>
    <rect x="-22" y="-14" width="44" height="27" rx="11" fill="#ffbc39"/>
    <rect x="-17" y="-9" width="34" height="17" rx="8" fill="#122655"/>
    <path strokeWidth="3.4" stroke="#95ffef" strokeLinecap="round" d="M-10-3v4m20-4v4M-3 2q3 4 6 0" fill="none"/>
    <path strokeWidth="2" stroke="white" strokeLinecap="round" d="M-13-11h10"/>
  </g>;
  if (kind === 2) return <g transform="rotate(32)">
    <path d="M-1 15Q-16 2-9-7l5 3-3-7q6-13 12-13Q17-13 10-7L6-4l5-1Q9 10-1 15Z" fill="#fff7fa" stroke="#342055" strokeLinejoin="round" strokeWidth="2.8"/>
    <path d="M1 9L6-17 7-9 4-2 9-4Z" fill="#bfa1ff"/>
    <path d="M-2 22L3-15M0 7L-6 0M0 3L6-2" stroke="#562a8e" strokeWidth="2.5" strokeLinecap="round"/>
  </g>;
  const tennis = kind===0;
  return <g>
    <circle r="20" fill={tennis?"#d7fa30":"#ff9238"}/>
    <path d="M-18-9q5 16 20 15T19-6A20 20 0 0 1-18-9" fill={tennis?"#94cb21":"#e44815"}/>
    {tennis
      ? <path d="M-19-6Q1-9-3-20M6 19Q1 2 20 1" stroke="#fff" strokeWidth="3.5" fill="none"/>
      : <path d="M0-20v40M-20 0h40M-13-15Q0 0-13 15M13-15Q0 0 13 15" stroke="#522132" strokeWidth="2.6" fill="none" transform="rotate(30)"/>}
    <ellipse cx="-7" cy="-10" rx="5" ry="3" fill="#fff" opacity=".55"/>
    <circle r="20" fill="none" stroke="#162642" strokeWidth="3"/>
  </g>;
});
