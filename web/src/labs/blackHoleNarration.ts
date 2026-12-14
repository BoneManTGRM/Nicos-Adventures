import en1 from "../assets/blackhole/audio/nl-voice-bh-1-en.mp3";
import es1 from "../assets/blackhole/audio/nl-voice-bh-1-es.mp3";
import en2 from "../assets/blackhole/audio/nl-voice-bh-2-en.mp3";
import es2 from "../assets/blackhole/audio/nl-voice-bh-2-es.mp3";
import en3 from "../assets/blackhole/audio/nl-voice-bh-3-en.mp3";
import es3 from "../assets/blackhole/audio/nl-voice-bh-3-es.mp3";
import en4 from "../assets/blackhole/audio/nl-voice-bh-4-en.mp3";
import es4 from "../assets/blackhole/audio/nl-voice-bh-4-es.mp3";
import en5 from "../assets/blackhole/audio/nl-voice-bh-5-en.mp3";
import es5 from "../assets/blackhole/audio/nl-voice-bh-5-es.mp3";

// Match the published lesson sequence. Each transcript is also the fallback for silent practice.
export const narration = [
  {
    text: [
      "The event horizon is a black hole’s point of no return. Once inside, even light cannot escape. Our black hole does not spin. Double its mass, and the radius of its horizon doubles too.",
      "El horizonte de sucesos es el límite sin regreso. Una vez dentro, ni la luz puede salir. Este agujero negro no gira. Al duplicar su masa, también se duplica el radio del horizonte.",
    ],
    audio: [en1, es1],
  },
  {
    text: [
      "Launch the little star sideways. Gravity pulls it toward the center. At just the right speed, it keeps falling around the black hole. That looping path is an orbit!",
      "Lanza la estrellita de lado. La gravedad la jala hacia el centro. A la velocidad justa, sigue cayendo alrededor del agujero negro. ¡Ese camino que da la vuelta es una órbita!",
    ],
    audio: [en2, es2],
  },
  {
    text: [
      "Can light turn a corner? Gravity curves the space around a black hole. Light follows that curve. A passing ray can bend and escape, but a ray that crosses the horizon is trapped.",
      "¿Puede doblarse la luz? La gravedad curva el espacio alrededor de un agujero negro. La luz sigue esa curva. Un rayo puede desviarse y escapar, pero si cruza el horizonte, queda atrapado.",
    ],
    audio: [en3, es3],
  },
  {
    text: [
      "Where does that golden glow come from? Gas swirls around the black hole in a hot, glowing disk. Gravity bends the light so much that we can even see gas on the far side!",
      "¿De dónde viene ese brillo dorado? El gas gira alrededor del agujero negro y forma un disco caliente y brillante. ¡La gravedad desvía tanto la luz que hasta podemos ver el gas del otro lado!",
    ],
    audio: [en4, es4],
  },
  {
    text: [
      "Which clock ticks more slowly? Both clocks hover in place. Gravity is stronger near the black hole, so the closer clock counts fewer seconds. If you were beside it, time would feel normal!",
      "¿Qué reloj avanza más despacio? Los dos relojes se mantienen en su lugar. Cerca del agujero negro la gravedad es más intensa y el reloj cuenta menos segundos. ¡A su lado, el tiempo pasa como siempre!",
    ],
    audio: [en5, es5],
  },
] as const;
