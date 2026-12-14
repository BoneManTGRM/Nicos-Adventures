/** Original picture cards shared by the school stand and writing prompts. */
const art = {
  apple: <>
    <path fill="#fb475a" d="M49 29C20 10 5 37 14 63Q24 95 47 84C76 102 94 51 82 33Q72 17 49 29Z"/>
    <path stroke="none" fill="#cc2347" d="M21 74Q62 95 80 40C93 58 68 98 47 82Q34 88 21 74Z"/>
    <path stroke="#ffe5ce" strokeWidth="7" d="M25 48Q24 37 34 36"/>
    <path stroke="#71412b" strokeWidth="6" d="M48 34Q46 19 54 9"/>
    <path fill="#48c167" d="M51 19Q59 0 79 10Q70 30 51 19Z"/>
  </>,
  juice: <>
    <path fill="none" strokeWidth="9" d="M53 39L57 13 74 7"/><path fill="none" stroke="#f77587" strokeWidth="4" d="M53 39L57 13 74 7"/>
    <path fill="#ffb731" d="M16 34L30 19H65L82 34V83L65 89H16Z"/>
    <path fill="#e88424" d="M65 34H82V83L65 89Z"/>
    <path fill="#ffeb8c" d="M16 34L30 19H65V34Z"/>
    <rect fill="#62e6ba" x="26" y="13" width="42" height="9" rx="2"/>
    <circle cx="41" cy="65" r="14" fill="#fff4af"/>
    <path stroke="#ed8127" strokeWidth="2.5" d="M41 54V76M30 65H52M33 57L49 73M33 73L49 57"/>
    <path fill="#45be71" d="M39 50Q36 39 55 40Q54 52 39 50Z"/>
  </>,
  book: <g transform="rotate(9 50 50)">
    <rect x="17" y="15" width="67" height="72" rx="7" fill="#fff0cb"/>
    <rect x="17" y="9" width="67" height="71" rx="7" fill="#5488ef"/>
    <path stroke="none" fill="#92cfff" d="M29 11H76Q82 11 82 23V35L29 69Z"/>
    <rect x="33" y="21" width="40" height="28" rx="4" fill="#fff"/>
    <path stroke="#5173ab" strokeWidth="3" d="M40 31H65M40 39H56"/>
    {[19,32,45,58,71].map(y=><path key={y} strokeWidth="5" d={"M11 "+y+"h12"}/>)}
    <path stroke="#fff" strokeWidth="2" d="M59 65H74M67 57V73"/>
  </g>,
  crayons: <>
    {["#fe6a73","#ffc743","#75e778","#6faff6","#c284ef"].map((c,i)=>
      <g key={c} transform={"translate("+(16+14*i)+" "+(i%2?5:13)+")"}>
        <path fill={c} d="M-1 31V13L6 0 13 13V31Z"/><path d="M0 15H12"/>
      </g>)}
    <rect x="10" y="36" width="80" height="52" rx="7" fill="#ffbb32"/>
    <path fill="#3fe0c5" d="M10 46L90 59V76L10 64Z"/>
    <path fill="#fff2ae" d="M50 42L56 53 69 55 59 64 61 76 50 70 39 76 41 64 31 55 44 53Z"/>
  </>,
  kite: <>
    <path fill="none" d="M48 57C73 76 14 69 29 84C41 96 70 76 77 91"/>
    <path fill="#ff6852" d="M47 6L85 24 53 68 12 30Z"/>
    <path fill="#69d5ef" d="M47 6L85 24 49 27Z"/>
    <path fill="#ffcd49" d="M12 30L49 27 53 68Z"/>
    <path fill="#ffcf4b" d="M28 64L42 74 51 61 57 77 42 74 32 80Z"/>
    <path stroke="#fff9bb" strokeWidth="4" d="M29 23L40 16"/>
  </>,
  robot: <>
    <path d="M50 10L50 23"/><circle cx="50" cy="11" r="6" fill="#f45973"/>
    <path fill="#79bdea" d="M26 43H10V60H26ZM74 43H90V60H74ZM25 72V87H40V70ZM60 70V87H75V72"/>
    <rect x="21" y="22" width="58" height="55" rx="15" fill="#ffa52c"/>
    <path fill="none" stroke="#ffdf6e" strokeWidth="5" d="M28 37Q30 27 43 28H63"/>
    <rect x="29" y="34" width="42" height="29" rx="10" fill="#1c375a"/>
    <path stroke="#7bffea" strokeWidth="4" fill="none" d="M39 43V49M61 43V49M45 54Q50 59 55 54"/>
  </>,
  star: <>
    <path fill="#ffc026" d="M50 6L63 32 94 37 71 59 77 89 50 75 23 89 29 59 6 37 37 32Z"/>
    <path fill="#ffe878" stroke="none" d="M50 12L61 36 86 39 50 52 14 39 39 36Z"/>
    <path fill="none" d="M39 48V53M61 48V53M46 58Q50 62 54 58"/>
    <path stroke="#fff6d4" strokeWidth="5" d="M44 34L49 24"/>
  </>,
  moon: <>
    <path fill="#fbc253" d="M75 15A40 40 0 1 0 87 71A34 34 0 0 1 75 15Z"/>
    <path stroke="none" fill="#ffec98" d="M63 14A38 38 0 0 0 20 70Q17 23 63 14Z"/>
    <path fill="#ffe993" d="M73 25L77 37 90 39 80 47 82 60 72 53 60 59 64 47 54 38 68 36Z"/>
    <path stroke="#be7433" strokeWidth="7" d="M32 65l0 .4M43 74l0 .4"/>
  </>,
  sun: <>
    {Array.from({length:12},(_,n)=><path key={n} transform={"rotate("+(n*30)+" 50 50)"} d="M50 5V13" stroke="#d45c25" strokeWidth="6"/>)}
    <circle cx="50" cy="50" r="29" fill="#ffca33"/>
    <path fill="none" d="M37 47V50M63 47V50M43 57Q50 65 57 57"/>
    <path fill="none" stroke="#fff6ca" strokeWidth="5" d="M32 38Q38 29 48 29"/>
  </>,
  cat: <>
    <path fill="#fba448" d="M12 46L16 9 41 28Q50 26 59 28L84 9 88 46Q100 84 50 88Q0 84 12 46Z"/>
    <path fill="#ff798d" stroke="none" d="M18 38L21 20 32 31ZM82 38L79 20 68 31Z"/>
    <ellipse cx="50" cy="70" rx="20" ry="13" fill="#fff1b7" stroke="none"/>
    <path fill="none" d="M32 51V56M68 51V56M43 69Q47 75 50 66Q53 75 57 69M46 63L50 66 54 63ZM5 62L21 65M8 75L21 71M95 62L79 65M92 75L79 71"/>
  </>,
  boat: <>
    <path fill="#fb6350" d="M8 59H92L75 82H25Z"/>
    <path fill="#fff9d4" d="M50 59V5L89 50H50"/>
    <path fill="#ffe557" d="M40 15L14 50H40Z"/>
    <path fill="none" stroke="#1da9c9" strokeWidth="7" d="M10 88Q20 81 30 88T50 88T70 88T90 88"/>
  </>,
  rocket: <g transform="rotate(34 50 50)">
    <path fill="#ff7241" d="M38 68Q35 83 50 94Q65 83 62 68Z"/>
    <path stroke="#ffd251" strokeWidth="8" d="M50 73V82"/>
    <path fill="#e44962" d="M40 39Q8 55 23 82L41 63ZM60 39Q92 55 77 82L59 63Z"/>
    <path fill="#e5f2ff" d="M50 1Q24 20 36 69H64Q76 20 50 1Z"/>
    <path fill="#f64a5c" d="M50 1Q39 9 36 24H64Q61 9 50 1Z"/>
    <circle cx="50" cy="43" r="11" fill="#3ab2f1"/>
    <path stroke="white" d="M45 41L49 38"/>
  </g>
};
export type SchoolIcon=keyof typeof art;
export function SchoolArt({item}:{item:SchoolIcon}){
  return <svg viewBox="0 0 100 100" aria-hidden="true" width="92" height="92" fill="none" stroke="#16294a" strokeWidth="3.7" strokeLinecap="round" strokeLinejoin="round">
    {art[item]}
  </svg>;
}
