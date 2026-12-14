import "./nature.css";

export function Sun({ x, y, bright }: { x:number; y:number; bright:boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${bright ? 1 : .68})`}>
    <circle r="89" fill="#fffac3" opacity=".2" />
    <circle r="63" fill="#fffbba" opacity=".36" />
    {Array.from({length:12}, (_, i)=><path key={i} transform={`rotate(${i*30})`}
      d="M0 -48v-10" fill="none" stroke="#fff89a" strokeWidth="6" strokeLinecap="round"/>)}
    <circle r="37" fill="#ffd433" stroke="#fff9b0" strokeWidth="6" />
    <path d="M-27-7Q-23-26-3-28" fill="none" stroke="#fff07b" strokeWidth="5" strokeLinecap="round"/>
  </g>;
}

export function Cloud({ x,y,scale=1 }: { x:number; y:number; scale?:number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-95 35A30 30 0 1 1-92-25A45 45 0 0 1-30-50A54 54 0 0 1 67-27A41 41 0 0 1 109 35Z" fill="white"/>
    <path d="M-120-5Q-93 23-65 5Q-34 28-4 5Q17-10 49 6Q115 13 118-10Q137 13 109 35L-95 35Q-128 26-120-5" fill="#c2e9ff"/>
  </g>;
}
