export const cases=[
 ["🌙","The missing moon","La luna perdida","Who caught the moon?","¿Quién atrapó la luna?","The dragon was fixing a crack in the moon!","¡El dragón estaba reparando una grieta en la luna!"],
 ["🎂","Birthday surprise","Sorpresa de cumpleaños","Who hid the cake?","¿Quién escondió el pastel?","The dragon was waiting for the candles!","¡El dragón esperaba las velitas!"],
 ["🎵","The secret song","La canción secreta","Who sang in the tower?","¿Quién cantó en la torre?","The dragon was singing a baby to sleep.","El dragón le cantaba a un bebé para dormirlo."],
 ["🦖","Dino footprints","Huellas de dinosaurio","Who made the giant tracks?","¿Quién dejó las huellas gigantes?","The dragon was wearing dinosaur slippers!","¡El dragón traía pantuflas de dinosaurio!"],
 ["🌈","Rainbow rescue","Rescate del arcoíris","Who took the colours?","¿Quién se llevó los colores?","The dragon painted a rainbow for a friend.","El dragón pintó un arcoíris para un amigo."],
 ["🏆","The lost trophy","El trofeo perdido","Who found the cup?","¿Quién encontró la copa?","The dragon brought it back for the whole team!","¡El dragón la trajo para todo el equipo!"]
];
export const props=[
 ["🌙","moon","luna"],["🔑","key","llave"],["⭐","star","estrella"],["🎈","balloon","globo"],
 ["🍎","apple","manzana"],["🎂","cake","pastel"],["🎸","guitar","guitarra"],["🥁","drum","tambor"],
 ["🔔","bell","campana"],["👟","shoe","tenis"],["🦖","dinosaur","dinosaurio"],["🪶","feather","pluma"],
 ["🌈","rainbow","arcoíris"],["🌸","flower","flor"],["☀️","sun","sol"],["⚽","ball","pelota"],
 ["🏆","cup","copa"],["🧢","cap","gorra"]
];
export const traits=[
 [["green","verde"],["purple","morado"],["blue","azul"],["orange","naranja"]],
 [["a crown","una corona"],["a hat","un sombrero"],["a bow","un moño"]],
 [["a star","una estrella"],["a heart","un corazón"],["a moon","una luna"]]
];
export const lines=[
 "The moon fell down.","A key opens the gate.","We can see a star.",
 "The red balloon floats.","I like this apple.","The cake smells good.",
 "She plays the guitar.","He has a drum.","The bell is ringing.",
 "I lost my shoe.","The dinosaur is hungry.","A feather floats down.",
 "Look at the rainbow!","The flower is pink.","The sun is shining.",
 "Kick the ball!","We won the cup.","Where is my cap?"
];
export function clue(slot:number,value:number){
 const [en,mx]=traits[slot][value];
 return [["The dragon is "+en+".","El dragón es "+mx+"."],
 ["It wears "+en+".","Lleva "+mx+"."],
 ["Its badge shows "+en+".","Su insignia tiene "+mx+"."]][slot];
}
export function orderLine(a:number,b:number){
 return "Touch the "+props[a][1]+", then the "+props[b][1]+".";
}
