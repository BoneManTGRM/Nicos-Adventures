// Single-line guides. Each path starts at an explicit M point and represents one stroke.
// Capitals rise to y=24. The short letter line is y=65, baseline y=130, tails end at y=161.
export const capitals:Record<string,string[]>={
 A:["M80 24L39 130","M80 24L121 130","M53 94H107"],
 B:["M49 24V130","M49 24H81C122 24 121 74 81 74H49","M49 74H85C130 74 130 130 85 130H49"],
 C:["M118 39C89 7 36 25 36 77C36 130 89 146 118 115"],
 D:["M46 24V130","M46 24H70C138 24 138 130 70 130H46"],
 E:["M48 24V130","M48 24H116","M48 76H104","M48 130H116"],
 F:["M48 24V130","M48 24H116","M48 76H104"],
 G:["M119 39C89 7 36 25 36 77C36 130 89 146 121 115V82H84"],
 H:["M45 24V130","M115 24V130","M45 76H115"],
 I:["M80 24V130","M50 24H110","M50 130H110"],
 J:["M106 24V98C106 143 49 137 49 103","M64 24H122"],
 K:["M47 24V130","M118 24L47 87","M74 64L118 130"],
 L:["M49 24V130H115"],
 M:["M31 130V24L80 111L129 24V130"],
 N:["M43 130V24L117 130V24"],
 Ñ:["M43 130V24L117 130V24","M56 10Q66 3 80 10T104 10"],
 O:["M80 24C21 24 21 130 80 130S139 24 80 24"],
 P:["M47 24V130","M47 24H84C131 24 131 83 84 83H47"],
 Q:["M80 24C21 24 21 130 80 130S139 24 80 24","M91 104L125 139"],
 R:["M47 24V130","M47 24H84C131 24 131 83 84 83H47","M80 83L118 130"],
 S:["M113 40C95 11 47 22 47 49C47 81 115 69 115 103C115 134 62 141 41 112"],
 T:["M35 24H125","M80 24V130"],
 U:["M44 24V92C44 143 116 143 116 92V24"],
 V:["M38 24L80 130L122 24"],
 W:["M24 24L53 130L80 55L107 130L136 24"],
 X:["M41 24L119 130","M119 24L41 130"],
 Y:["M40 24L80 80","M120 24L80 80V130"],
 Z:["M43 24H117L43 130H117"]
};
export const lowercase:Record<string,string[]>={
 a:["M109 97C109 54 51 54 51 97S109 141 109 97","M109 65V130"],
 b:["M51 24V130","M51 97C51 54 109 54 109 97S51 141 51 97"],
 c:["M107 76C87 52 51 69 51 97C51 128 87 141 107 119"],
 d:["M109 97C109 54 51 54 51 97S109 141 109 97","M109 24V130"],
 e:["M50 96H110C110 53 50 54 50 96C50 128 86 140 107 120"],
 f:["M104 30Q77 11 77 50V130","M55 65H103"],
 g:["M109 97C109 54 51 54 51 97S109 141 109 97","M109 65V128C109 166 69 169 54 149"],
 h:["M52 24V130","M52 95C52 56 108 55 108 92V130"],
 i:["M80 65V130","M80 39V40"],
 j:["M91 65V134Q91 165 60 158","M91 39V40"],
 k:["M54 24V130","M109 65L54 110","M77 91L110 130"],
 l:["M80 24V130"],
 m:["M33 65V130","M33 94C33 57 80 56 80 89V130","M80 94C80 57 127 56 127 89V130"],
 n:["M52 65V130","M52 95C52 56 108 55 108 92V130"],
 ñ:["M52 65V130","M52 95C52 56 108 55 108 92V130","M56 43Q66 33 80 43T104 43"],
 o:["M80 65C40 65 40 130 80 130S120 65 80 65"],
 p:["M51 65V161","M51 97C51 54 109 54 109 97S51 141 51 97"],
 q:["M109 97C109 54 51 54 51 97S109 141 109 97","M109 65V161"],
 r:["M61 65V130","M61 98Q65 62 104 65"],
 s:["M101 73C88 58 56 65 56 82C56 100 105 93 105 114C105 131 69 138 53 120"],
 t:["M75 36V109Q75 133 98 129","M52 65H100"],
 u:["M52 65V103C52 141 108 141 108 99","M108 65V130"],
 v:["M49 65L80 130L111 65"],
 w:["M30 65L54 130L80 76L106 130L130 65"],
 x:["M53 65L107 130","M107 65L53 130"],
 y:["M49 65L80 130","M111 65L66 161"],
 z:["M52 65H108L52 130H108"]
};
export const digits:Record<string,string[]>={
 0:["M80 24C34 24 34 130 80 130S126 24 80 24"],1:["M56 47L82 24V130","M55 130H110"],
 2:["M47 55C47 9 115 16 115 53C115 76 64 107 46 130H118"],
 3:["M49 41C68 8 116 27 109 54Q105 76 76 76C140 76 112 162 44 118"],
 4:["M92 24L38 98H120","M102 24V130"],
 5:["M110 24H55L50 75C67 60 114 65 114 99C114 130 72 142 46 117"],
 6:["M105 24C50 40 27 127 79 130C127 133 126 66 83 66Q64 66 49 85"],
 7:["M43 24H117L63 130"],
 8:["M80 24C43 24 42 61 80 75C127 91 122 130 80 130S33 91 80 75C118 61 117 24 80 24"],
 9:["M111 55C111 14 49 14 49 55S111 97 111 55","M111 55Q110 109 61 130"]
};

export type InkPoint={x:number;y:number};
export function sampleSegment(a:InkPoint,b:InkPoint){
 const count=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/3));
 return Array.from({length:count},(_,i)=>({x:a.x+(b.x-a.x)*(i+1)/count,y:a.y+(b.y-a.y)*(i+1)/count}));
}

// Compare the space covered, independent of speed or handedness. This gives guidance
// on the next stroke without claiming to recognize handwriting.
export function traceFit(guides:InkPoint[][],ink:InkPoint[][]){
 const sample=ink.flat();
 const near=(point:InkPoint,pts:InkPoint[])=>pts.some(p=>(p.x-point.x)**2+(p.y-point.y)**2<=81);
 const tracks=guides.flat();
 const covered=guides.map(points=>points.filter(p=>near(p,sample)).length/Math.max(1,points.length));
 const missing=covered.findIndex(n=>n<.79);
 const outside=sample.filter(p=>!near(p,tracks)).length>sample.length*.22;
 return {missing,outside};
}
