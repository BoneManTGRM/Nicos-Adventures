import {units} from "./academyUnits";
export type T=(en:string,mx:string)=>string;
export const band=(track:number)=>track<8?track:track-5;
export const worlds=[
 ["Grammar Castle","Castillo de gramática"],["Vocabulary Pirates","Piratas del vocabulario"],["Detective Nico","Detective Nico"],["Nico’s Voice Studio","Estudio de voz"],["Spelling Galaxy","Galaxia de ortografía"],["Dinosaur Rescue","Rescate de dinosaurios"],["English World Cup","Copa de inglés"],["Story Wizard","Mago de cuentos"],["Travel with Nico","Viaja con Nico"],["Cambridge Championship","Campeonato Cambridge"]
];
export const icons=["🏰","🏴‍☠️","🔎","🎤","🚀","🦖","⚽","🪄","🌍","🏆"];
export const skills=[["Grammar","Gramática"],["Vocabulary","Vocabulario"],["Reading","Lectura"],["Speaking","Habla"],["Spelling","Ortografía"],["Listening","Escucha"],["Vocabulary","Vocabulario"],["Writing","Escritura"],["Speaking","Habla"],["Mixed","Mixto"]];
export const rules=[
`Use is with one person.|Usa is con una persona.|My friend ___ happy.|Nico ___ at home.|is/are/am
Use are with we, you or they.|Usa are con we, you o they.|They ___ my friends.|We ___ ready.|are/am/is
Use an before a vowel sound.|Usa an antes de un sonido vocálico.|I see ___ elephant.|She has ___ orange.|an/a/two
Add s for regular plurals.|Añade s para el plural regular.|One dog, two ___.|I see three ___.|dogs/dog/dog's
Use my for something I own.|Usa my para algo mío.|I have a bag. It is ___ bag.|I own a hat. It is ___ hat.|my/me/I
Use can with the base verb.|Después de can usa el verbo base.|Fish can ___.|Can you ___?|swim/swims/swimming
Use the -ing form after am for an action now.|Usa la forma -ing tras am para una acción actual.|I am ___ now.|Look! I am ___ too.|running/run/runs
Ask where for a place.|Usa where para un lugar.|___ is Dad? In bed.|___ is my hat? On the desk.|Where/Who/When
Use has with he or she.|Usa has con he o she.|He ___ a pet.|She ___ two pens.|has/have/having
Use these for several things nearby.|Usa these para varias cosas cercanas.|___ are my hands.|Look! ___ are my new shoes.|These/This/That`,
`Use was with one and were with we or they in the past.|En pasado usa was en singular y were con we o they.|Yesterday we ___ outside.|Last night the boys ___ tired.|were/was/are
One person in the past takes was.|En pasado usa was con una persona.|Yesterday she ___ ill.|My friend ___ here last week.|was/were/is
After did use the base verb.|Usa el verbo base después de did.|Did they ___ home?|Where did you ___ yesterday?|go/went/goes
Use than after a comparative.|Usa than tras un comparativo.|A horse is bigger ___ a cat.|I am taller ___ my sister.|than/then/as
Use went for go in the past.|Went es el pasado de go.|I ___ to school yesterday.|We ___ swimming last week.|went/go/going
Use often before the main verb.|Pon often antes del verbo principal.|We often ___ football.|My friends usually ___ tennis.|play/plays/playing
Use some in positive statements with uncountable nouns.|Usa some en afirmaciones con nombres incontables.|There is ___ milk.|I need ___ water.|some/a/many
Use at for clock times.|Usa at con horas.|We start ___ six.|The bus leaves ___ noon.|at/on/in
Use to before a verb after want.|Usa to después de want antes del verbo.|I want ___ read.|They want ___ dance.|to/for/at
Use because to give a reason.|Usa because para explicar la causa.|I ate ___ I was hungry.|We ran ___ we were late.|because/but/or`,
`Use has with a singular subject and a past participle.|Usa has con sujeto singular y participio.|She ___ just arrived.|The bus ___ already left.|has/have/is
Use since with the starting point.|Usa since con el momento inicial.|I have lived here ___ May.|We have known her ___ 2020.|since/for/during
Use for with a duration.|Usa for con una duración.|He has lived here ___ a year.|We have waited ___ an hour.|for/since/at
Use while for an action in progress.|Usa while para una acción en curso.|I fell ___ I was running.|I heard it ___ I was reading.|while/during/until
Use who for people.|Usa who con personas.|The girl ___ won is here.|I know the man ___ called.|who/which/where
Use the present after if for a likely future.|Con if y futuro probable usa presente en la condición.|If it ___, we will stay.|We will get wet if it ___.|rains/will rain/raining
Use must not for a ban.|Must not indica prohibición.|It is forbidden. You ___ enter.|No bikes. You ___ cycle here.|must not/do not have to/can
Use as twice for equality.|Repite as en comparaciones de igualdad.|She is as tall ___ me.|I run as fast ___ you.|as/than/like
Use too before an adjective for excess.|Usa too antes de un adjetivo para indicar exceso.|The box is ___ heavy to lift.|The cup is ___ hot to touch.|too/enough/many
Use the before a superlative in a group.|Usa the antes de un superlativo del grupo.|He is ___ tallest in class.|This is ___ biggest of all.|the/a/an`,
`Enjoy takes an -ing form.|Después de enjoy usa -ing.|I enjoy ___ books.|Do you enjoy ___ novels?|reading/read/to read
Use much with uncountable nouns.|Usa much con nombres incontables.|How ___ time is left?|How ___ water do we need?|much/many/few
Use enough after the adjective.|Enough va después del adjetivo.|Are you old ___ to go?|Is it warm ___ to swim?|enough/too/very
After should use the base verb.|Después de should usa el verbo base.|You should ___ now.|Should we ___ together?|leave/leaves/to leave
Use going to for a plan.|Usa going to para planes.|I am going ___ visit Rome.|She is going ___ cook.|to/for/at
Use on for a named day.|Usa on con días.|See you ___ Friday.|We meet ___ Tuesday.|on/in/at
A passive uses be plus a participle.|La pasiva usa be y participio.|These bags are ___ here.|My shoes were ___ in Mexico.|made/make/making
Use any in a negative statement.|Usa any en una oración negativa.|I do not have ___ tickets.|There are not ___ seats left.|any/a/much
Use would like with an infinitive.|Usa would like con infinitivo.|I would like ___ join.|Would you like ___ stay?|to/for/of
Use mine without a following noun.|Usa mine sin sustantivo después.|This belongs to me. It is ___.|That is my seat. It is ___.|mine/my/me`,
`Use past perfect for the earlier past event.|Usa el pasado perfecto para el hecho anterior.|By the time I arrived, they ___ already left.|When we reached the stop, the bus ___ already gone.|had/have/has
Use would for an imagined result.|Usa would para un resultado hipotético.|If I had wings, I ___ fly.|I ___ travel if I had more time.|would/will/am
Use the base verb after used to.|Después de used to va el verbo base.|I used to ___ here.|She used to ___ nearby.|live/lived/living
Use statement order in indirect questions.|En preguntas indirectas usa el orden afirmativo.|Do you know where ___?|Tell me where ___.|he lives/does he live/lives he
Use despite with a noun phrase.|Usa despite con una frase nominal.|___ the rain, we played.|___ the delay, we made it.|Despite/Although/However
Use whose to express possession.|Whose expresa posesión.|I met a boy ___ sister paints.|The writer ___ book won is here.|whose/who/which
Use a gerund after a preposition.|Usa -ing después de una preposición.|We look forward to ___ you.|She talked about ___ you.|meeting/meet/met
Use might for uncertainty.|Usa might para una posibilidad.|It ___ rain later. I am unsure.|He ___ be there. I have no idea.|might/must definitely/is
Use a negative tag after a positive statement.|Añade una coletilla negativa tras una afirmación.|She is here, ___?|Ana is ready, ___?|isn’t she/is she/does she
Use the participle after have.|Usa participio después de have.|Have you ever ___ a horse?|I have never ___ a bike.|ridden/rode/ride`,
`Invert after rarely at the start.|Invierte tras rarely al inicio.|Rarely ___ I seen such skill.|Rarely ___ we been so close.|have/had been/did
Use would have for an unreal past result.|Usa would have para un resultado pasado irreal.|Had I known, I ___ stayed.|If I had seen it, I ___ stopped.|would have/would/will
Use an -ing form after avoid.|Tras avoid usa -ing.|Avoid ___ assumptions.|We avoided ___ a scene.|making/make/to make
Use have + object + participle for an arranged service.|Usa have + objeto + participio para un servicio contratado.|I had my bike ___.|She had her watch ___.|repaired/repairing/repair
Use wish with past perfect for past regret.|Usa wish con pasado perfecto para lamentar el pasado.|I wish I ___ listened yesterday.|We wish we ___ booked sooner.|had/have/would
Use so before an adjective alone.|Usa so antes de un adjetivo sin sustantivo.|It was ___ dark that we stopped.|She was ___ tired that she slept.|so/such/enough
Use must have for a confident past deduction.|Must have expresa deducción sobre el pasado.|He must ___ forgotten.|They must ___ missed the train.|have/has/had
Use unless for if not.|Unless significa a menos que.|You cannot enter ___ you have a ticket.|Nothing will change ___ we act.|unless/despite/during
Use a participle for a reduced passive clause.|Usa participio para una pasiva reducida.|The letter ___ yesterday arrived today.|The parcels ___ by air arrived first.|sent/sending/send
Use rather than to contrast alternatives.|Rather than contrasta opciones.|We walked rather ___ wait.|I chose tea rather ___ coffee.|than/then/to`,
`Use than after no sooner.|Después de no sooner se usa than.|No sooner had we left ___ it rained.|No sooner had she spoken ___ he left.|than/when/then
Use inversion after under no circumstances.|Invierte después de under no circumstances.|Under no circumstances ___ you enter.|Under no circumstances ___ we disclose it.|should/ought/are
Use a bare verb after a formal demand that.|Tras una exigencia formal usa subjuntivo en forma base.|They demanded that he ___ present.|It is vital that she ___ informed.|be/being/has
Use a perfect participle for a completed prior action.|El participio perfecto señala una acción previa terminada.|___ finished, she left.|___ reviewed the files, he agreed.|Having/Being/To
Use lest with a precaution.|Lest introduce aquello que se desea evitar.|He whispered ___ he should wake her.|We kept copies ___ we should lose the originals.|lest/despite/whereas
Use much as to concede a point.|Much as introduce una concesión.|Much ___ I admire her, I disagree.|Much ___ we tried, we failed.|as/than/like
Use if only with the past perfect for regret.|Usa if only con el pasado perfecto para lamentar algo.|If only I ___ listened then!|If only we ___ known earlier!|had/have/did
Use a singular verb with each.|Each exige verbo singular.|Each of the proposals ___ merit.|Each of our candidates ___ experience.|has/have/having
Use thereby to introduce the resulting effect.|Thereby enlaza una acción y su consecuencia.|She resigned, ___ ending the dispute.|He signed, ___ accepting the terms.|thereby/despite/whereas
Use but for with a noun in a hypothetical exception.|But for equivale a de no ser por.|But ___ your help, we would have lost.|But ___ the delay, we would be home.|for/of/by`,
`Use be that as it may to concede before objecting.|Esta expresión concede un punto antes de objetar.|Be that as it ___, we disagree.|Be that as it ___, costs remain high.|may/would/might have
Use were it not for in a formal hypothetical.|Usa were it not for en hipótesis formales.|___ it not for you, I would resign.|___ it not for luck, we would be lost.|Were/Have/Do
Use not so much X as Y to reframe a claim.|Usa not so much X as Y para reformular.|It was not so much luck ___ timing.|It was not so much false ___ incomplete.|as/than/like
Use suffice it to say to summarise.|Suffice it to say introduce un resumen.|Suffice it ___ say that we left.|Suffice it ___ say I declined.|to/for/that
Use should in tentative formal conditions.|Should introduce una condición formal tentativa.|___ you require help, please call.|___ the need arise, contact us.|Should/Were/Had
Use hard as for a concessive fronted phrase.|Hard as introduce una concesión al inicio.|Hard ___ he tried, he failed.|Hard ___ we worked, doubts persisted.|as/though that/despite
Use would sooner with a past form for another person.|Usa pasado al expresar preferencia por una acción ajena.|I would sooner he ___ tomorrow.|We would sooner she ___ next week.|came/comes/to come
Use yet after a fronted comparative idea for emphasis.|Yet intensifica un comparativo.|The next objection was ___ more subtle.|The final version was ___ more elusive.|yet/very/many
Use the fixed phrase in so far as to limit scope.|In so far as delimita el alcance.|In so far ___ it helps, I agree.|In so far ___ we know, it stands.|as/that/than
Use all but to mean almost.|All but puede significar casi.|The practice has all ___ vanished.|The dispute was all ___ settled.|but/although/of`
].map(page=>page.split("\n").map(line=>{
 const [en,mx,a,b,v]=line.split("|");return {en,mx,examples:[a,b],options:v.split("/")};
}));
export function mix<T>(list:T[],seed:number){
 const a=list.slice();let n=(seed+11)*7919;
 for(let i=a.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
export const clean=(v:string)=>v.toLowerCase().trim().replace(/[’]/g,"'").replace(/[.!?]+$/,"").replace(/\s+/g," ");
export function soundTip(word:string,t:T){
 const cues=[
  ["th","Let your tongue touch the edges of your teeth. Compare thin and this.","Acerca la lengua al borde de los dientes. Compara thin y this."],
  ["sh","Round your lips for the sound in ship.","Redondea los labios para el sonido de ship."],
  ["ing$","Finish with the nasal sound in sing.","Termina con el sonido nasal de sing."],
  ["tion$","Listen to the unstressed ending in station.","Escucha la terminación sin acento de station."],
  ["^w","Round your lips, then open them as in we.","Redondea los labios y ábrelos como en we."],
  ["^r","Keep your tongue from tapping the roof of your mouth.","Evita que la lengua golpee el paladar."],
  ["^v","Touch your lower lip with your top teeth and hum.","Toca el labio inferior con los dientes de arriba y hazlos vibrar."],
  ["^b","Close both lips before releasing the sound.","Junta los labios y suelta el sonido."],
  ["^p","Try puffing a little air onto your hand as in pen.","Suelta un poco de aire sobre tu mano como en pen."],
  ["^s[^h]","Start with a stream of air, like a snake.","Empieza con un soplo continuo como una serpiente."],
  ["^f","Put your top teeth lightly on your lower lip and blow.","Coloca los dientes de arriba sobre el labio inferior y sopla."],
 ];
 const x=cues.find(c=>new RegExp(c[0]).test(word));
 return x?t(x[1],x[2]):t("Tap each syllable. Say the stressed part a little louder, then blend.","Marca cada sílaba. Resalta la parte fuerte y luego une los sonidos.");
}
export const allWords=units.map(page=>page.flatMap(r=>r.words));
export const school=["the science fair","the school newspaper","the music club","a class trip","school sports day","the reading club","a school play","the student council","a school garden","a team project"];
