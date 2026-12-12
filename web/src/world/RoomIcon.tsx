import type { ReactNode } from "react";

const icons = {
  charge: <path fill="#ffe17b" stroke="#ffb957" d="M13.5 2 4 13h7l-1 9 10-12h-7z" />,
  rest: <>
    <path fill="#c6baff" stroke="#f2dfff" d="M12 3a9 9 0 1 0 9 10 7 7 0 0 1-9-10Z"/>
    <path fill="#ffdb88" stroke="none" d="m18 1 1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/>
  </>,
  repair: <path fill="#89d7ff" stroke="#e1f5ff" d="M15 3a6 6 0 0 0-6 7l-6.5 6.5a3 3 0 0 0 4.5 4L13 14a6 6 0 0 0 8-7l-4 4-4-4 4-4z"/>,
  snack: <>
    <path fill="#fc7383" stroke="#ffb4ac" d="M12 8c-6-4-10 0-9 5s4 10 9 8c5 2 8-3 9-8s-3-9-9-5Z"/>
    <path fill="#9cf4bd" stroke="#9cf4bd" d="M12 6q0-5 6-4-1 4-6 4Z"/>
    <path fill="none" stroke="#ffe0d7" d="M6 13q0-2 2-3"/>
  </>,
  dance: <g fill="#73edcf" stroke="#a8fae6">
    <ellipse cx="5" cy="18" rx="3.5" ry="3" /><ellipse cx="17.5" cy="15" rx="3.5" ry="3" />
    <path d="M8.5 18V6L21 3v12-8L8.5 10Z" />
  </g>,
  star: <path fill="currentColor" stroke="currentColor" d="m12 2 3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z" />,
  home: <g fill="none" stroke="currentColor" strokeWidth="2">
    <path d="m2 11 10-9 10 9M5 9v12h14V9"/><path fill="currentColor" d="M10 21v-7h4v7"/>
  </g>,
} satisfies Record<string, ReactNode>;

export function RoomIcon({ name }: { name: keyof typeof icons }) {
  return <svg className="room-icon" aria-hidden="true" viewBox="0 0 24 24"
    strokeLinejoin="round" strokeLinecap="round" strokeWidth="1.4">{icons[name]}</svg>;
}
