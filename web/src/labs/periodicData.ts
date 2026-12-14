// Names, symbols and placement: IUPAC, PubChem (US spellings) and CCH–UNAM, Química I, p.117.
// https://iupac.org/what-we-do/periodic-table-of-elements/
// https://pubchem.ncbi.nlm.nih.gov/periodic-table/
// https://cch.unam.mx/sites/default/files/recursos_files/PAE_Quimica1.pdf#page=117
// Electrons per principal shell for a neutral ground-state atom. NIST through U, then RSC
// and PubChem. For Lr use 7p¹ (RSC). Superheavy atoms include predicted configurations.
// https://math.nist.gov/DFTdata/atomdata/configuration.html
// https://periodic-table.rsc.org/element/103/lawrencium
// Further reading on everyday uses and word origins: https://periodic-table.rsc.org/

type Pair = readonly [string,string];
export const families = {
  nonmetal:["Other nonmetals","Otros no metales","#85edd1"],
  noble:["Noble gases","Gases nobles","#b6c5ff"],
  alkali:["Alkali metals","Metales alcalinos","#ff9e9c"],
  earth:["Alkaline earth metals","Alcalinotérreos","#ffd095"],
  halogen:["Halogens","Halógenos","#77d7ff"],
  metalloid:["Metalloids","Metaloides","#c3ec7c"],
  transition:["d-block metals","Metales del bloque d","#ffe37e"],
  metal:["Other metals","Otros metales","#c4d4e5"],
  lanthanide:["Lanthanides","Lantánidos","#ffb9db"],
  actinide:["Actinides","Actínidos","#dabaff"],
} as const;
export type Family = keyof typeof families;
export const familyKeys=Object.keys(families) as Family[];

export type ElementInfo = {
  number:number;
  symbol:string;
  name:Pair;
  fact:Pair;
  shells:readonly number[];
  period:number;
  group:number|null;
  column:number;
  row:number;
  family:Family;
};

type Row = [number,string,string,string,number[],string,string];
const rows:Row[]=[
  [1,"H","Hydrogen","Hidrógeno",[1],"Each water molecule holds two hydrogen atoms and one oxygen atom. See the 2 in H₂O?","Cada molécula de agua tiene dos átomos de hidrógeno y uno de oxígeno. ¿Ves el 2 en H₂O?"],
  [2,"He","Helium","Helio",[2],"A helium balloon floats because helium is lighter than the same volume of air.","Un globo con helio flota porque el helio pesa menos que el mismo volumen de aire."],
  [3,"Li","Lithium","Litio",[2,1],"Lithium ions move inside many rechargeable phone batteries.","Los iones de litio se mueven dentro de muchas baterías recargables de celular."],
  [4,"Be","Beryllium","Berilio",[2,2],"Emeralds are green crystals of a mineral that contains beryllium.","Las esmeraldas son cristales verdes de un mineral que contiene berilio."],
  [5,"B","Boron","Boro",[2,3],"Some oven dishes have boron in their glass. It helps them handle changes in heat.","El vidrio de algunos moldes para horno contiene boro. Les ayuda a resistir cambios de temperatura."],
  [6,"C","Carbon","Carbono",[2,4],"A diamond and the graphite in a pencil are both made of carbon atoms arranged in different ways.","Un diamante y el grafito de un lápiz tienen átomos de carbono acomodados de formas distintas."],
  [7,"N","Nitrogen","Nitrógeno",[2,5],"Nearly four out of every five molecules in dry air are nitrogen gas, N₂.","Casi cuatro de cada cinco moléculas del aire seco son de nitrógeno, N₂."],
  [8,"O","Oxygen","Oxígeno",[2,6],"Take a breath. About one in five molecules of dry air is O₂, a pair of oxygen atoms.","Respira. Cerca de una de cada cinco moléculas del aire seco es O₂, un par de átomos de oxígeno."],
  [9,"F","Fluorine","Flúor",[2,7],"Many toothpastes contain fluoride, a form of fluorine that helps protect teeth.","Muchas pastas dentales contienen fluoruro, una forma de flúor que ayuda a proteger los dientes."],
  [10,"Ne","Neon","Neón",[2,8],"When electricity passes through neon gas in a sign, the gas glows red-orange.","Cuando pasa electricidad por el gas neón de un letrero, brilla con un color rojo anaranjado."],
  [11,"Na","Sodium","Sodio",[2,8,1],"In a crystal of table salt, sodium ions and chloride ions form a repeating pattern.","En un cristal de sal de mesa, los iones de sodio y de cloruro forman un patrón que se repite."],
  [12,"Mg","Magnesium","Magnesio",[2,8,2],"A magnesium atom sits at the center of each molecule of chlorophyll, the green pigment in leaves.","Cada molécula de clorofila, el pigmento verde de las hojas, tiene un átomo de magnesio en el centro."],
  [13,"Al","Aluminum","Aluminio",[2,8,3],"A drink can is mostly aluminum. It can be recycled to make a new can.","Una lata de bebida es casi toda de aluminio. Se puede reciclar para hacer otra lata."],
  [14,"Si","Silicon","Silicio",[2,8,4],"Beach sand often contains quartz, a crystal made of silicon and oxygen.","En la arena de la playa suele haber cuarzo, un cristal de silicio y oxígeno."],
  [15,"P","Phosphorus","Fósforo",[2,8,5],"Your bones contain a mineral made with calcium and phosphorus.","Tus huesos tienen un mineral que contiene calcio y fósforo."],
  [16,"S","Sulfur","Azufre",[2,8,6],"Bright yellow crystals of sulfur can form near volcanoes.","Cerca de los volcanes se pueden formar cristales de azufre de color amarillo intenso."],
  [17,"Cl","Chlorine","Cloro",[2,8,7],"Chloride, an ion of chlorine, pairs with sodium in table salt, NaCl.","El cloruro, un ion del cloro, se combina con el sodio en la sal de mesa, NaCl."],
  [18,"Ar","Argon","Argón",[2,8,8],"Some windows trap argon gas between two sheets of glass to slow heat transfer.","Algunas ventanas tienen argón entre dos vidrios para que el calor pase más despacio."],
  [19,"K","Potassium","Potasio",[2,8,8,1],"Bananas, beans and potatoes all contain potassium.","Los plátanos, los frijoles y las papas contienen potasio."],
  [20,"Ca","Calcium","Calcio",[2,8,8,2],"Eggshells and seashells contain calcium carbonate. Look for their different shapes.","Los cascarones de huevo y las conchas de mar contienen carbonato de calcio. Compara sus formas."],
  [21,"Sc","Scandium","Escandio",[2,8,9,2],"Some bicycle frames mix a little scandium into aluminum.","En algunos cuadros de bicicleta se mezcla un poco de escandio con aluminio."],
  [22,"Ti","Titanium","Titanio",[2,8,10,2],"Some glasses have frames made with titanium, a strong, light metal.","Algunos armazones de lentes se hacen con titanio, un metal resistente y ligero."],
  [23,"V","Vanadium","Vanadio",[2,8,11,2],"A little vanadium helps make tough steel for tools.","Un poco de vanadio ayuda a fabricar acero resistente para herramientas."],
  [24,"Cr","Chromium","Cromo",[2,8,13,1],"Chromium in stainless steel helps keep a spoon from rusting.","El cromo del acero inoxidable ayuda a que una cuchara no se oxide."],
  [25,"Mn","Manganese","Manganeso",[2,8,13,2],"Manganese helps plants use sunlight to split water and release oxygen.","El manganeso ayuda a las plantas a usar la luz del sol para dividir el agua y liberar oxígeno."],
  [26,"Fe","Iron","Hierro",[2,8,14,2],"Iron in your red blood cells helps carry oxygen from your lungs to your body.","El hierro de tus glóbulos rojos ayuda a llevar oxígeno de los pulmones al resto del cuerpo."],
  [27,"Co","Cobalt","Cobalto",[2,8,15,2],"Some blue patterns on pottery get their deep color from cobalt compounds.","Algunos dibujos azules de la cerámica deben su color intenso a compuestos de cobalto."],
  [28,"Ni","Nickel","Níquel",[2,8,16,2],"Many shiny coins contain a mixture of copper and nickel.","Muchas monedas brillantes contienen una mezcla de cobre y níquel."],
  [29,"Cu","Copper","Cobre",[2,8,18,1],"Electric current flows easily through copper, so it is used inside many cables.","La corriente eléctrica pasa con facilidad por el cobre. Por eso se usa dentro de muchos cables."],
  [30,"Zn","Zinc","Zinc",[2,8,18,2],"A layer of zinc can keep a steel fence from rusting.","Una capa de zinc puede proteger una cerca de acero contra la oxidación."],
  [31,"Ga","Gallium","Galio",[2,8,18,3],"Some blue LEDs use a crystal made with gallium and nitrogen.","Algunos focos LED azules usan un cristal de galio y nitrógeno."],
  [32,"Ge","Germanium","Germanio",[2,8,18,4],"Germanium compounds help guide light through glass fibers that carry internet signals.","Los compuestos de germanio ayudan a guiar la luz en las fibras de vidrio que llevan señales de internet."],
  [33,"As","Arsenic","Arsénico",[2,8,18,5],"Some solar cells on satellites contain a crystal of gallium and arsenic.","Algunas celdas solares de satélites contienen un cristal de galio y arsénico."],
  [34,"Se","Selenium","Selenio",[2,8,18,6],"Selenium can give glass a pink or red color.","El selenio puede dar al vidrio un color rosa o rojo."],
  [35,"Br","Bromine","Bromo",[2,8,18,7],"Bromine is one of just two elements that are liquid at 25 °C and ordinary air pressure. The other is mercury.","Solo dos elementos son líquidos a 25 °C y a presión normal. Uno es el bromo y el otro es el mercurio."],
  [36,"Kr","Krypton","Kriptón",[2,8,18,8],"Some energy-saving windows have krypton gas between the panes.","Algunas ventanas que ahorran energía tienen gas kriptón entre los vidrios."],
  [37,"Rb","Rubidium","Rubidio",[2,8,18,8,1],"Some precise clocks keep time using rubidium atoms.","Algunos relojes de gran precisión miden el tiempo con átomos de rubidio."],
  [38,"Sr","Strontium","Estroncio",[2,8,18,8,2],"Strontium compounds can give a ceramic glaze a glossy finish.","Los compuestos de estroncio pueden dar brillo al esmalte de la cerámica."],
  [39,"Y","Yttrium","Itrio",[2,8,18,9,2],"Yttrium is one of four elements named for the Swedish village of Ytterby.","El itrio es uno de cuatro elementos que llevan el nombre del pueblo sueco de Ytterby."],
  [40,"Zr","Zirconium","Circonio",[2,8,18,10,2],"The sparkling stone called cubic zirconia is made of zirconium and oxygen.","La piedra brillante llamada circonia cúbica está hecha de circonio y oxígeno."],
  [41,"Nb","Niobium","Niobio",[2,8,18,12,1],"A little niobium can help make strong steel for bridges.","Un poco de niobio puede ayudar a fabricar acero resistente para puentes."],
  [42,"Mo","Molybdenum","Molibdeno",[2,8,18,13,1],"Bacteria in the roots of bean plants use molybdenum to turn nitrogen from air into a form plants can use.","Las bacterias en las raíces del frijol usan molibdeno para convertir el nitrógeno del aire en una forma que la planta aprovecha."],
  [43,"Tc","Technetium","Tecnecio",[2,8,18,13,2],"Technetium was the first element people made before finding it in nature.","El tecnecio fue el primer elemento que se fabricó antes de encontrarlo en la naturaleza."],
  [44,"Ru","Ruthenium","Rutenio",[2,8,18,15,1],"Some electrical switches have a hard coating of ruthenium.","Algunos interruptores eléctricos tienen una capa resistente de rutenio."],
  [45,"Rh","Rhodium","Rodio",[2,8,18,16,1],"A thin coating of rhodium makes some jewelry extra shiny.","Una capa delgada de rodio da más brillo a algunas joyas."],
  [46,"Pd","Palladium","Paladio",[2,8,18,18],"Palladium helps change some of the gases in car exhaust into less harmful gases.","El paladio ayuda a transformar algunos gases del escape de los autos en otros menos dañinos."],
  [47,"Ag","Silver","Plata",[2,8,18,18,1],"A fine layer of silver reflects the light in many mirrors.","En muchos espejos, una capa fina de plata refleja la luz."],
  [48,"Cd","Cadmium","Cadmio",[2,8,18,18,2],"Some old rechargeable batteries used nickel and cadmium.","Algunas baterías recargables antiguas usaban níquel y cadmio."],
  [49,"In","Indium","Indio",[2,8,18,18,3],"A see-through layer containing indium helps many touchscreens sense your finger.","Una capa transparente con indio ayuda a muchas pantallas táctiles a detectar tu dedo."],
  [50,"Sn","Tin","Estaño",[2,8,18,18,4],"Bronze in many statues is a mix of copper and tin.","El bronce de muchas estatuas es una mezcla de cobre y estaño."],
  [51,"Sb","Antimony","Antimonio",[2,8,18,18,5],"Antimony makes some metal mixtures harder, including the type once used for printing letters.","El antimonio endurece algunas mezclas de metales, como la que se usaba para imprimir letras."],
  [52,"Te","Tellurium","Telurio",[2,8,18,18,6],"Some thin solar panels contain a layer made of cadmium and tellurium.","Algunos paneles solares delgados tienen una capa de cadmio y telurio."],
  [53,"I","Iodine","Yodo",[2,8,18,18,7],"Iodized salt contains a small amount of an iodine compound.","La sal yodada contiene un poco de un compuesto de yodo."],
  [54,"Xe","Xenon","Xenón",[2,8,18,18,8],"Some camera flashes use xenon gas to give a sudden burst of light.","El flash de algunas cámaras usa gas xenón para dar un destello de luz."],
  [55,"Cs","Cesium","Cesio",[2,8,18,18,8,1],"Scientists use a steady rhythm in cesium atoms to define the length of a second.","Para definir cuánto dura un segundo, se usa un ritmo constante de los átomos de cesio."],
  [56,"Ba","Barium","Bario",[2,8,18,18,8,2],"The white mineral barite contains barium. Its crystals can look like flower petals.","El mineral blanco llamado barita contiene bario. Sus cristales pueden parecer pétalos."],
  [57,"La","Lanthanum","Lantano",[2,8,18,18,9,2],"Some camera lenses contain lanthanum to help bend light.","Los lentes de algunas cámaras contienen lantano para ayudar a desviar la luz."],
  [58,"Ce","Cerium","Cerio",[2,8,18,19,9,2],"Cerium oxide helps polish glass until its surface is smooth.","El óxido de cerio ayuda a pulir el vidrio hasta que quede liso."],
  [59,"Pr","Praseodymium","Praseodimio",[2,8,18,21,8,2],"Some yellow ceramic glazes get their color from praseodymium.","Algunos esmaltes amarillos de cerámica deben su color al praseodimio."],
  [60,"Nd","Neodymium","Neodimio",[2,8,18,22,8,2],"Tiny, strong magnets in many headphones contain neodymium.","Los pequeños y potentes imanes de muchos audífonos contienen neodimio."],
  [61,"Pm","Promethium","Prometio",[2,8,18,23,8,2],"Its name comes from Prometheus, a character in Greek myths.","Su nombre viene de Prometeo, un personaje de los mitos griegos."],
  [62,"Sm","Samarium","Samario",[2,8,18,24,8,2],"Magnets made with samarium and cobalt can work even at high temperatures.","Los imanes de samario y cobalto funcionan incluso a altas temperaturas."],
  [63,"Eu","Europium","Europio",[2,8,18,25,8,2],"Europium compounds give a bright red glow in some screens.","Los compuestos de europio dan un brillo rojo intenso a algunas pantallas."],
  [64,"Gd","Gadolinium","Gadolinio",[2,8,18,25,9,2],"The mineral gadolinite and the element gadolinium both honor the chemist Johan Gadolin.","El mineral gadolinita y el elemento gadolinio llevan el nombre del químico Johan Gadolin."],
  [65,"Tb","Terbium","Terbio",[2,8,18,27,8,2],"Some glowing green pixels on older screens used terbium compounds.","Algunos píxeles verdes de las pantallas antiguas usaban compuestos de terbio."],
  [66,"Dy","Dysprosium","Disprosio",[2,8,18,28,8,2],"Dysprosium helps magnets in some electric motors keep their strength when hot.","El disprosio ayuda a que los imanes de algunos motores eléctricos conserven su fuerza al calentarse."],
  [67,"Ho","Holmium","Holmio",[2,8,18,29,8,2],"Its name comes from Holmia, the Latin name for Stockholm in Sweden.","Su nombre viene de Holmia, el nombre en latín de Estocolmo, en Suecia."],
  [68,"Er","Erbium","Erbio",[2,8,18,30,8,2],"Erbium helps boost pulses of light in long cables under the sea.","El erbio ayuda a reforzar los pulsos de luz en largos cables bajo el mar."],
  [69,"Tm","Thulium","Tulio",[2,8,18,31,8,2],"Thulium takes its name from Thule, an old name for a place far to the north.","El tulio recibe su nombre de Tule, un nombre antiguo para un lugar muy al norte."],
  [70,"Yb","Ytterbium","Iterbio",[2,8,18,32,8,2],"Ytterbium, yttrium, terbium and erbium all get their names from the same village in Sweden.","El iterbio, el itrio, el terbio y el erbio reciben sus nombres del mismo pueblo de Suecia."],
  [71,"Lu","Lutetium","Lutecio",[2,8,18,32,9,2],"The name lutetium comes from Lutetia, an old name for Paris.","El nombre lutecio viene de Lutecia, un nombre antiguo de París."],
  [72,"Hf","Hafnium","Hafnio",[2,8,18,32,10,2],"Some tiny computer chips have layers of hafnium oxide.","Algunos diminutos chips de computadora tienen capas de óxido de hafnio."],
  [73,"Ta","Tantalum","Tántalo",[2,8,18,32,11,2],"Some tiny parts that store electric charge in phones contain tantalum.","Algunas piezas diminutas que almacenan carga eléctrica en los celulares contienen tántalo."],
  [74,"W","Tungsten","Wolframio",[2,8,18,32,12,2],"The wire that glows inside many old light bulbs is tungsten.","El alambre que brilla dentro de muchos focos antiguos es de wolframio."],
  [75,"Re","Rhenium","Renio",[2,8,18,32,13,2],"Rhenium helps metal parts in jet engines stand up to heat.","El renio ayuda a que las piezas metálicas de los motores de avión resistan el calor."],
  [76,"Os","Osmium","Osmio",[2,8,18,32,14,2],"A cube of osmium weighs more than a cube of gold of exactly the same size.","Un cubo de osmio pesa más que uno de oro del mismo tamaño."],
  [77,"Ir","Iridium","Iridio",[2,8,18,32,15,2],"A thin rock layer rich in iridium helped scientists connect an asteroid impact with the end of the non-bird dinosaurs.","Una capa de roca rica en iridio ayudó a relacionar el impacto de un asteroide con la desaparición de los dinosaurios no avianos."],
  [78,"Pt","Platinum","Platino",[2,8,18,32,17,1],"Some rings are made of platinum, a shiny metal that stays bright.","Algunos anillos se hacen de platino, un metal que conserva su brillo."],
  [79,"Au","Gold","Oro",[2,8,18,32,18,1],"A tiny amount of gold can be rolled into a sheet thin enough to decorate a picture frame.","Un poco de oro se puede aplanar hasta formar una hoja muy fina para decorar un marco."],
  [80,"Hg","Mercury","Mercurio",[2,8,18,32,18,2],"Mercury is a metal that is liquid at 25 °C. Some old thermometers used it.","El mercurio es un metal líquido a 25 °C. Se usaba en algunos termómetros antiguos."],
  [81,"Tl","Thallium","Talio",[2,8,18,32,18,3],"A bright green line in a pattern of light helped scientists discover thallium.","Una línea de color verde intenso en un patrón de luz ayudó a descubrir el talio."],
  [82,"Pb","Lead","Plomo",[2,8,18,32,18,4],"The dark part of your pencil is graphite, a form of carbon. The metal lead is a different element.","La parte oscura de tu lápiz es grafito, una forma de carbono. El plomo es otro elemento."],
  [83,"Bi","Bismuth","Bismuto",[2,8,18,32,18,5],"Bismuth can grow into staircase-shaped crystals. A thin outer layer makes rainbow colors.","El bismuto puede formar cristales en forma de escalera. Una capa delgada crea colores de arcoíris."],
  [84,"Po","Polonium","Polonio",[2,8,18,32,18,6],"Polonium was named for Poland, where the scientist Marie Curie was born.","El polonio recibió su nombre por Polonia, donde nació la científica Marie Curie."],
  [85,"At","Astatine","Astato",[2,8,18,32,18,7],"Astatine is so rare that only tiny traces exist in Earth’s crust at any one time.","El astato es tan raro que solo hay cantidades diminutas en la corteza terrestre en un momento dado."],
  [86,"Rn","Radon","Radón",[2,8,18,32,18,8],"Radon is a colorless gas that forms naturally in some rocks and soil.","El radón es un gas sin color que se forma naturalmente en algunas rocas y suelos."],
  [87,"Fr","Francium","Francio",[2,8,18,32,18,8,1],"Marguerite Perey named this element for her home country, France.","Marguerite Perey dio a este elemento el nombre de su país, Francia."],
  [88,"Ra","Radium","Radio",[2,8,18,32,18,8,2],"Marie and Pierre Curie discovered radium the same year they discovered polonium.","Marie y Pierre Curie descubrieron el radio el mismo año que el polonio."],
  [89,"Ac","Actinium","Actinio",[2,8,18,32,18,9,2],"The 15 elements from actinium to lawrencium are called the actinides.","Los 15 elementos del actinio al lawrencio se llaman actínidos."],
  [90,"Th","Thorium","Torio",[2,8,18,32,18,10,2],"Thorium is named after Thor, the god of thunder in Norse stories.","El nombre torio viene de Thor, el dios del trueno en los relatos nórdicos."],
  [91,"Pa","Protactinium","Protactinio",[2,8,18,32,20,9,2],"One form of protactinium changes into actinium over time.","Una forma de protactinio se convierte en actinio con el tiempo."],
  [92,"U","Uranium","Uranio",[2,8,18,32,21,9,2],"Uranium was named for the planet Uranus. What planet comes next?","El uranio lleva el nombre del planeta Urano. ¿Qué planeta le sigue?"],
  [93,"Np","Neptunium","Neptunio",[2,8,18,32,22,9,2],"Neptunium comes right after uranium, just as Neptune follows Uranus in the solar system.","El neptunio sigue al uranio, como Neptuno sigue a Urano en el sistema solar."],
  [94,"Pu","Plutonium","Plutonio",[2,8,18,32,24,8,2],"This element takes its name from Pluto, a dwarf planet.","Este elemento lleva el nombre de Plutón, un planeta enano."],
  [95,"Am","Americium","Americio",[2,8,18,32,25,8,2],"Americium is named for the Americas. Look for europium just above it in the table.","El americio lleva el nombre de América. Busca el europio justo arriba en la tabla."],
  [96,"Cm","Curium","Curio",[2,8,18,32,25,9,2],"Curium honors two scientists, Marie Curie and Pierre Curie.","El curio honra a dos científicos, Marie Curie y Pierre Curie."],
  [97,"Bk","Berkelium","Berkelio",[2,8,18,32,27,8,2],"Berkelium gets its name from Berkeley, a city in California.","El berkelio recibe su nombre de Berkeley, una ciudad de California."],
  [98,"Cf","Californium","Californio",[2,8,18,32,28,8,2],"This element takes its name from California, the state where scientists first made it.","El nombre de este elemento viene de California, el estado donde se creó por primera vez."],
  [99,"Es","Einsteinium","Einstenio",[2,8,18,32,29,8,2],"This element honors Albert Einstein, a scientist who studied light, space and time.","Este elemento honra a Albert Einstein, un científico que estudió la luz, el espacio y el tiempo."],
  [100,"Fm","Fermium","Fermio",[2,8,18,32,30,8,2],"Element 100 honors Enrico Fermi, a physicist born in Italy.","El elemento 100 honra a Enrico Fermi, un físico que nació en Italia."],
  [101,"Md","Mendelevium","Mendelevio",[2,8,18,32,31,8,2],"Dmitri Mendeleev left gaps for missing elements in an early periodic table. Element 101 honors him.","Dmitri Mendeléyev dejó espacios para elementos que faltaban en una de las primeras tablas periódicas. El elemento 101 lo honra."],
  [102,"No","Nobelium","Nobelio",[2,8,18,32,32,8,2],"Both nobelium and the Nobel Prizes are named after Alfred Nobel.","Tanto el nobelio como los premios Nobel llevan el nombre de Alfred Nobel."],
  [103,"Lr","Lawrencium","Lawrencio",[2,8,18,32,32,8,3],"The last actinide honors the scientist Ernest Lawrence.","El último actínido honra al científico Ernest Lawrence."],
  [104,"Rf","Rutherfordium","Rutherfordio",[2,8,18,32,32,10,2],"This element honors Ernest Rutherford, who helped discover the nucleus of the atom.","Este elemento honra a Ernest Rutherford, quien ayudó a descubrir el núcleo del átomo."],
  [105,"Db","Dubnium","Dubnio",[2,8,18,32,32,11,2],"This element takes its name from Dubna, a city in Russia.","Este elemento recibe su nombre de Dubná, una ciudad de Rusia."],
  [106,"Sg","Seaborgium","Seaborgio",[2,8,18,32,32,12,2],"The chemist Glenn Seaborg was still alive when this element was named in his honor.","El químico Glenn Seaborg aún vivía cuando este elemento recibió su nombre en su honor."],
  [107,"Bh","Bohrium","Bohrio",[2,8,18,32,32,13,2],"Bohrium honors Niels Bohr, who developed an early model of the atom.","El bohrio honra a Niels Bohr, quien desarrolló uno de los primeros modelos del átomo."],
  [108,"Hs","Hassium","Hasio",[2,8,18,32,32,14,2],"Hassium takes its name from Hesse, a state in Germany.","El hasio recibe su nombre de Hesse, un estado de Alemania."],
  [109,"Mt","Meitnerium","Meitnerio",[2,8,18,32,32,15,2],"This element honors Lise Meitner, a physicist born in Austria.","Este elemento honra a Lise Meitner, una física que nació en Austria."],
  [110,"Ds","Darmstadtium","Darmstadtio",[2,8,18,32,32,16,2],"Its name comes from Darmstadt, a German city where scientists first made this element.","Su nombre viene de Darmstadt, una ciudad de Alemania donde se creó este elemento por primera vez."],
  [111,"Rg","Roentgenium","Roentgenio",[2,8,18,32,32,17,2],"This element honors Wilhelm Röntgen, who discovered X-rays.","Este elemento honra a Wilhelm Röntgen, quien descubrió los rayos X."],
  [112,"Cn","Copernicium","Copernicio",[2,8,18,32,32,18,2],"The astronomer Nicolaus Copernicus taught that Earth goes around the Sun. This element honors him.","El astrónomo Nicolás Copérnico explicó que la Tierra gira alrededor del Sol. Este elemento lo honra."],
  [113,"Nh","Nihonium","Nihonio",[2,8,18,32,32,18,3],"Nihon is one way to say Japan in Japanese. It gave this element its name.","Nihon es una manera de decir Japón en japonés. De ahí viene el nombre de este elemento."],
  [114,"Fl","Flerovium","Flerovio",[2,8,18,32,32,18,4],"Flerovium takes its name from a science laboratory in Dubna, Russia.","El flerovio recibe su nombre de un laboratorio de ciencias de Dubná, en Rusia."],
  [115,"Mc","Moscovium","Moscovio",[2,8,18,32,32,18,5],"Moscovium honors the Moscow region of Russia.","El moscovio lleva el nombre de la región de Moscú, en Rusia."],
  [116,"Lv","Livermorium","Livermorio",[2,8,18,32,32,18,6],"This element takes its name from a laboratory in Livermore, California.","Este elemento recibe su nombre de un laboratorio de Livermore, California."],
  [117,"Ts","Tennessine","Teneso",[2,8,18,32,32,18,7],"The name tennessine honors Tennessee, a state in the United States.","El nombre teneso honra a Tennessee, un estado de Estados Unidos."],
  [118,"Og","Oganesson","Oganesón",[2,8,18,32,32,18,8],"This element honors scientist Yuri Oganessian. Its 118 protons put it at the end of row seven.","Este elemento honra al científico Yuri Oganesián. Sus 118 protones lo colocan al final de la séptima fila."],
];

function position(n:number) {
  const period=[2,10,18,36,54,86,118].findIndex(end=>end>=n)+1;
  // The detached series occupy periods 6 and 7 between groups 2 and 4.
  if(n>=57 && n<=71)return {period,group:null,row:8,column:n-54};
  if(n>=89 && n<=103)return {period,group:null,row:9,column:n-86};
  const place=n-[0,2,10,18,36,54,86][period-1];
  const group=period===1 ? (n===1?1:18) : place<=2 ? place :
    period<=3 ? place+10 : period<=5 ? place : place-14;
  return {period,group,row:period,column:group};
}

function familyOf(n:number, group:number|null):Family {
  if(group===null)return n<89?"lanthanide":"actinide";
  if(n===1)return "nonmetal";
  if(group===1)return "alkali";
  if(group===2)return "earth";
  if(group<=12)return "transition";
  if(group===17)return "halogen";
  if(group===18)return "noble";
  if([5,14,32,33,51,52].includes(n))return "metalloid";
  if([6,7,8,15,16,34].includes(n))return "nonmetal";
  return "metal";
}

export const elements:readonly ElementInfo[]=rows.map(([number,symbol,en,mx,shells,fact,hecho])=>{
  const placement=position(number);
  return {number,symbol,name:[en,mx],fact:[fact,hecho],shells,...placement,family:familyOf(number,placement.group)};
});

const aliases:Record<number,string[]>={
  13:["aluminium"],16:["sulphur"],30:["cinc"],36:["criptón"],40:["zirconio"],53:["iodo"],
  55:["caesium"],73:["tantalio"],74:["tungsteno","volframio","wolfram"],99:["einsteinio","einstenio"],
  103:["laurencio"],108:["hassio"],110:["darmstatio"],111:["roentgenio","röntgenio"],
};
const fold=(s:string)=>s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const names=elements.map(e=>[e.symbol,...e.name,...(aliases[e.number]??[])].map(fold));

export function findElements(text:string, family:Family|"all"="all") {
  const query=fold(text);
  const subset=elements.filter(item=>family==="all"||item.family===family);
  if(!query)return subset;
  if(/^\d+$/.test(query))return subset.filter(item=>item.number===Number(query));
  const score=(e:ElementInfo)=>{
    const words=names[e.number-1];
    if(words.includes(query))return 0;
    if(words.some(w=>w.startsWith(query)))return 1;
    return words.some(w=>w.includes(query))?2:3;
  };
  return subset.filter(e=>score(e)<3).sort((a,b)=>score(a)-score(b));
}
