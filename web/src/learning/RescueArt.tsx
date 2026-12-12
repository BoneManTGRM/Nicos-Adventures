import type { MissionId } from './languageRescue';

const eyes = (
  <g fill="#102947" stroke="none">
    <circle cx="34" cy="48" r="4" />
    <circle cx="60" cy="48" r="4" />
    <path stroke="#102947" fill="none" d="M42 55q5 6 10 0" />
  </g>
);
const art: Record<string, React.ReactNode> = {
  robot: (
    <>
      <path d="M47 14v14M14 40v17m68-17v17" />
      <circle cx="47" cy="13" r="7" fill="#ffac48" />
      <rect x="17" y="23" width="62" height="54" rx="16" fill="#8de6ed" />
      <rect x="23" y="34" width="50" height="31" rx="11" fill="white" />
      {eyes}
    </>
  ),
  key: (
    <>
      <path d="M49 28 10 67v16h16V72h12V61h9l14-14" fill="#ffb636" />
      <circle cx="63" cy="32" r="23" fill="#ffdc65" />
      <circle cx="68" cy="27" r="7" fill="#fff9dd" />
    </>
  ),
  door: (
    <>
      <path fill="#e49351" d="M19 84V13h56v71Z" />
      <path fill="#ffbf76" d="M26 84V20l40 7v57Z" />
      <circle cx="56" cy="54" r="5" fill="#ffe369" />
      <path d="M12 84h71" />
    </>
  ),
  battery: (
    <>
      <path fill="#cedff5" d="M39 20V9h18v11" />
      <rect x="24" y="18" width="48" height="66" rx="9" fill="#50d895" />
      <path fill="#fff8af" d="M52 28 34 54h12l-3 17 18-26H50Z" />
    </>
  ),
  turtle: (
    <>
      <path fill="#49d4a2" d="M35 26Q7 6 13 34l10 9Q4 61 17 74l16-9q26 29 28-4L49 30Z" />
      <ellipse cx="38" cy="46" rx="28" ry="23" fill="#87d957" />
      <path fill="#46b472" d="m32 30 17 6v17L32 61l-10-16Z" />
      <circle cx="72" cy="41" r="16" fill="#6debb8" />
      <circle cx="77" cy="38" r="2" />
    </>
  ),
  boat: (
    <>
      <path d="M45 9v51M45 11 13 50h32Z" fill="#ffac54" />
      <path fill="white" d="M52 23v27h28Z" />
      <path fill="#fc736d" d="M9 58h78L72 78H24Z" />
      <path stroke="#237bb2" d="M7 80q9 8 20 0 10 8 20 0 10 8 20 0 12 8 22 0" />
    </>
  ),
  shell: (
    <>
      <path fill="#ffaca6" d="M30 71Q-7 39 15 30q0-16 17-13 15-16 30 0 19-3 19 14 22 10-16 40l3 9H27Z" />
      <path stroke="#b34a69" d="m15 30 20 32m-3-45 10 45m20-45L53 62m28-31L60 62" />
    </>
  ),
  fish: (
    <>
      <path fill="#f88343" d="M23 46Q51 7 86 46 54 88 23 52L8 65V31Z" />
      <path fill="#ffdc71" d="M55 27Q41 45 55 68L42 65q-11-16 0-34Z" />
      <circle cx="70" cy="43" r="3" />
    </>
  ),
  rocket: (
    <g transform="rotate(37 48 48)">
      <path fill="#fc7356" d="M31 46 19 74l29-9 29 9-12-28Z" />
      <path fill="#f6f6ff" d="M34 65Q22 31 48 6q26 25 14 59Z" />
      <circle fill="#60d6ff" cx="48" cy="36" r="9" />
      <path fill="#ffcc49" d="M39 71q2 10 9 17 8-9 9-17Z" />
    </g>
  ),
  moon: (
    <>
      <path fill="#ffe582" d="M57 10a38 38 0 1 0 28 58Q28 77 57 10Z" />
      <path stroke="#d4a03d" d="M25 43h1m6 18h2" />
    </>
  ),
  star: (
    <>
      <path fill="#ffcf52" d="m47 7 13 26 28 5-20 20 4 28-25-14-25 14 5-28L7 38l28-5Z" />
      {eyes}
    </>
  ),
  planet: (
    <g transform="rotate(-26 48 48)">
      <circle cx="48" cy="48" r="31" fill="#bc90ff" />
      <path d="M19 38q24-9 58 0M28 69q17-6 39 0" stroke="#8056cb" />
      <path d="M16 42q-31 15 32 15t32-15" stroke="#203552" strokeWidth="10" />
      <path d="M16 42q-31 15 32 15t32-15" stroke="#ffca65" strokeWidth="5" />
    </g>
  ),
};
export function Icon({ id }: { id: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      className="wr-icon"
      aria-hidden="true"
      fill="none"
      stroke="#163454"
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {art[id]}
    </svg>
  );
}
export function Journey({ mission, steps, hero }: { mission: MissionId; steps: number; hero: string }) {
  return (
    <div className="wr-journey" aria-hidden="true">
      <svg viewBox="0 0 800 110" preserveAspectRatio="none">
        {mission === 'lab' ? (
          <path
            d="M0 12h140l32 32h110l36-36h130m350 14H560l-20 20h-80M0 94h390l52-52M800 96H450"
            stroke="white"
            strokeOpacity=".16"
            fill="none"
            strokeWidth="5"
          />
        ) : (
          <path
            d="M0 55Q70 26 140 55T280 55T420 55T560 55T700 55T840 55V110H0Z"
            fill="white"
            fillOpacity=".12"
          />
        )}
        <path d="M0 94Q110 67 220 94T440 94T660 94T880 94V110H0Z" fill="#091738" opacity=".28" />
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={i * 34} cy={9 + ((i * 19) % 55)} r={(i % 3) + 1} fill="#ffffff99" />
        ))}
      </svg>
      <div className="wr-track">
        <div style={{ width: (steps * 100) / 6 + '%' }} />
        {Array.from({ length: 7 }, (_, i) => (
          <b key={i} style={{ left: (i * 100) / 6 + '%' }}>
            {i <= steps ? '★' : '·'}
          </b>
        ))}
        <span style={{ left: (steps * 100) / 6 + '%' }}>
          <Icon id={hero} />
        </span>
      </div>
    </div>
  );
}
