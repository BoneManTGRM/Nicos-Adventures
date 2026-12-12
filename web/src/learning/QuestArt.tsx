import grove from '../assets/canopy/grove.webp';
import garage from '../assets/art/garage/garage-workshop.webp';
import meadow from '../assets/art/garage/garage-meadow.webp';
import dune from '../assets/art/garage/garage-dunes.webp';
import fox from '../assets/pets/crew-fox-bot-v3.webp';
import cat from '../assets/pets/crew-robot-cat-v3.webp';
import dog from '../assets/pets/crew-robot-dog-v3.webp';
import dragon from '../assets/pets/crew-tiny-dragon-v3.webp';
import orb from '../assets/pets/crew-space-orb-v3.webp';
import owl from '../assets/pets/crew-owl-scout-v3.webp';
import penguin from '../assets/pets/crew-penguin-bot-v3.webp';
import dino from '../assets/pets/crew-mini-dinosaur-v3.webp';
import { vocabulary } from './rescueQuest';

export const worlds = [
  { en: 'Windmill Woods', 'es-MX': 'Bosque del Molino', scene: grove, pet: fox, name: 'Finn' },
  {
    en: 'Ripple Reef',
    'es-MX': 'Arrecife Azul',
    scene: '/games/starfall-anglers/assets/exhibit-fresh.webp',
    pet: cat,
    name: 'Miso',
  },
  { en: 'Bolt Factory', 'es-MX': 'Fábrica de Rayos', scene: garage, pet: dog, name: 'Bolt' },
  {
    en: 'Stardust Sea',
    'es-MX': 'Mar de Estrellas',
    scene: '/games/moonpaw/assets/nebula.webp',
    pet: orb,
    name: 'Nova',
  },
  { en: 'Honey Hills', 'es-MX': 'Colinas de Miel', scene: meadow, pet: owl, name: 'Pip' },
  {
    en: 'Frost Cavern',
    'es-MX': 'Cueva Polar',
    scene: '/games/starfall-anglers/assets/exhibit-ice.webp',
    pet: penguin,
    name: 'Frost',
  },
  { en: 'Echo Canyon', 'es-MX': 'Cañón del Eco', scene: dune, pet: dino, name: 'Rocco' },
  {
    en: 'Moon Palace',
    'es-MX': 'Palacio Lunar',
    scene: '/games/moonpaw/assets/observatory.webp',
    pet: dragon,
    name: 'Luna',
  },
];
export function Picture({ id }: { id: number }) {
  return (
    <img
      className="rq-image"
      alt=""
      draggable={false}
      src={'/games/word-rescue/' + vocabulary[id].en + '.webp'}
    />
  );
}
const paths = {
  'sky-icon': 'M2 5 22 12 2 19 6 12Z M6 12H21',
  back: 'M19 12H4m7-7-7 7 7 7',
  close: 'm6 6 12 12M18 6 6 18',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  muted: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  map: 'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17',
  book: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  bolt: 'M14 2 4 14h7l-1 8 10-12h-7z',
  star: 'M12 2l3 6.4 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1z',
  hint: 'M9 18v-2a7 7 0 1 1 6 0v2zM10 22h4',
  check: 'm4 12 5 5L20 6',
  pause: 'M8 5v14m8-14v14',
  play: 'm7 4 13 8-13 8z',
};
export function Glyph({ icon }: { icon: keyof typeof paths }) {
  return (
    <svg className={'rq-icon rq-' + icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[icon]} />
    </svg>
  );
}
export function Stars({ count }: { count: number }) {
  return (
    <span className="rq-stars" aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <i key={n} data-on={n <= count}>
          <Glyph icon="star" />
        </i>
      ))}
    </span>
  );
}
