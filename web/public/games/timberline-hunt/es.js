// Only visible labels are translated. Record keys, medal IDs and selectors stay in English.
(() => {
  'use strict';
  const locale=window.NicoLocale;
  if(!locale)return;
  const labels=Object.create(null);
  function names(en,es){
    const from=en.split('|'),to=es.split('|');
    if(from.length!==to.length)throw new Error('Mismatched Timberline labels');
    from.forEach((v,i)=>{labels[v]=to[i];});
  }
  names('African savanna elephant|African forest elephant|White rhinoceros|Giraffe|Hippopotamus|Common eland|Eurasian brown bear|Asiatic black bear|Sun bear|Sloth bear|Spectacled bear|Giant panda|Spirit bear|Cinnamon bear|Glacier bear|Himalayan brown bear|Kamchatka brown bear|Tibetan blue bear|Alaska Peninsula brown bear|Ussuri brown bear|Himalayan black bear|Sri Lankan sloth bear|Formosan black bear|Bornean sun bear|East Siberian brown bear|Brown giant panda',
    'Elefante africano de sabana|Elefante africano de bosque|Rinoceronte blanco|Jirafa|Hipopótamo|Eland común|Oso pardo euroasiático|Oso negro asiático|Oso malayo|Oso bezudo|Oso de anteojos|Panda gigante|Oso espíritu|Oso canela|Oso glaciar|Oso pardo del Himalaya|Oso pardo de Kamchatka|Oso azul tibetano|Oso pardo de la península de Alaska|Oso pardo de Ussuri|Oso negro del Himalaya|Oso bezudo de Sri Lanka|Oso negro de Formosa|Oso malayo de Borneo|Oso pardo de Siberia oriental|Panda gigante café');
  names('Vicuña|Andean fox|Wild yak|Snow leopard|Sambar deer|Warthog|Plains zebra|Greater kudu|Cape buffalo|Blue wildebeest|Impala|Lion|Leopard|American black bear|Grizzly bear|Kodiak bear|Polar bear|Musk ox|Arctic fox|Elk|Whitetail|Hare|Red fox|Pheasant|Wild boar|Brown bear',
    'Vicuña|Zorro andino|Yak salvaje|Leopardo de las nieves|Ciervo sambar|Facóquero|Cebra de llanura|Kudú mayor|Búfalo cafre|Ñu azul|Impala|León|Leopardo|Oso negro americano|Oso grizzly|Oso de Kodiak|Oso polar|Buey almizclero|Zorro ártico|Uapití|Venado cola blanca|Liebre|Zorro rojo|Faisán|Jabalí|Oso pardo');
  names('Acacia Plains|Baobab Basin|Kodiak Coast|Aurora Shelf|Ember Valley|Bluewater Lake|Frostpine Pass|Canopy River|Cedar Sound|Cloud Terrace|Jade Hollow|Sky Plateau|Amber Taiga|Monsoon Grove',
    'Llanura de acacias|Cuenca del baobab|Costa de Kodiak|Aurora boreal|Valle de brasas|Lago azul|Paso helado|Río selvático|Bahía del cedro|Terraza de nubes|Cuenca de jade|Meseta del cielo|Taiga de ámbar|Bosque del monzón');
  names('Africa|Arctic|North America|Andes|Asia|Eurasia|Sunrise|Copper dusk|Sea mist|Northern lights|Golden hour|First light|Moonrise|Morning mist|Coastal mist|Cloudbreak|Bamboo shade|Alpine dawn|Amber afternoon|Monsoon sun',
    'África|Ártico|Norteamérica|Andes|Asia|Eurasia|Amanecer|Ocaso cobrizo|Bruma marina|Aurora boreal|Hora dorada|Amanecer|Salida de la luna|Neblina matinal|Bruma costera|Cielo despejado|Sombra del bambú|Alba alpina|Tarde de ámbar|Sol del monzón');
  names('East African grassland|African river country|Alaskan coastal meadow|Arctic coastal tundra|Autumn meadow|Boreal lakeshore|Alpine snowfield|Central African forest clearing|North Pacific rainforest|Andean cloud forest|East Asian forest|Himalayan and Tibetan highlands|Northern Eurasian forests|South and Southeast Asian forests',
    'Sabana de África oriental|Riberas de África|Pradera costera de Alaska|Tundra costera ártica|Pradera otoñal|Orilla de un lago boreal|Nieves alpinas|Claro de África central|Selva del Pacífico Norte|Bosque nuboso andino|Bosque de Asia oriental|Tierras altas del Himalaya y el Tíbet|Bosques del norte de Eurasia|Bosques del sur y sureste de Asia');
  names('Sunmane|Copper Tusk|Old Breakwater|Northstar|The Gilded Stag|Midnight|Silverback|River Monarch|White Cedar|The Stargazer|Jade Keeper|Cloudwalker|The Amber King|Honeyheart',
    'Melena Solar|Colmillo de Cobre|Viejo Rompeolas|Estrella del Norte|El Ciervo Dorado|Medianoche|Lomo de Plata|Monarca del Río|Cedro Blanco|El Astrónomo|Guardián de Jade|Caminanubes|El Rey de Ámbar|Corazón de Miel');
  names('Sunstone|Copper Tusk Charm|Tideglass|Aurora Lens|Antler Crown|Kingfisher Feather|Moonstone|Forest Pearl|Cedar Token|Condor Thread|Jade Blossom|Cloud Bell|Amber Claw|Honeycomb',
    'Piedra solar|Amuleto de cobre|Cristal de marea|Lente de aurora|Corona de astas|Pluma de martín pescador|Piedra lunar|Perla del bosque|Ficha de cedro|Hilo de cóndor|Flor de jade|Campana de nubes|Garra de ámbar|Panal');
  names('Tusk Trail|Bear Country|Night Prowl|Ghost Bears|African wetlands|Northern wilderness|Big-cat country|Old-growth forests|Ivory Compass|Northern Paw|Starlit Mane|Cedar Moon',
    'Senda del colmillo|Tierra de osos|Ronda nocturna|Osos fantasma|Humedales de África|Tierras del norte|Tierra de felinos|Bosques ancestrales|Brújula de marfil|Huella del norte|Melena estelar|Luna de cedro');
  names('Savanna census|River crossing|The River Monarch|The mountain pass|Coastal giants|Northstar on ice|Riverbank shadows|Above the clouds|The golden mane|Bamboo trail|The pale crossing',
    'Censo de la sabana|Cruce del río|El Monarca del Río|El paso de montaña|Gigantes de la costa|Estrella del Norte en el hielo|Sombras en la ribera|Sobre las nubes|La melena dorada|Senda de bambú|El cruce pálido');
  names('Kopje Crossing|East Africa|The Sunmane crossing|Acacia Gate|Waterhole|Lion Rock|Sun disc|Cedar Run|North Pacific|The Silverback gathering|Cedar Bend|Salmon Ford|Granite Ridge|Cedar cone|Aurora Reach|High Arctic|The Northstar passage|Frost Gate|Mirror Lagoon|Northern Arch|Ice star|Sundown|Moonlight',
    'Paso de las rocas|África oriental|El cruce de Melena Solar|Puerta de acacias|Aguaje|Roca del León|Disco solar|Senda del cedro|Pacífico Norte|La reunión de Lomo de Plata|Curva del cedro|Vado del salmón|Cresta de granito|Piña de cedro|Confín de la aurora|Alto Ártico|El paso de Estrella del Norte|Puerta de hielo|Laguna Espejo|Arco del norte|Estrella de hielo|Atardecer|Luz de luna');
  names('Brass Tusk|Cinderback|Embermane|Blue Hour|Red Comet|Fogbound|Sun|Peak|Flame|Star|Bolt|Wave|Late sun|Pine mist|Ember dusk|Aurora|Passing rain|Sea fog',
    'Colmillo de Latón|Lomo de Ceniza|Melena de Fuego|Hora Azul|Cometa Rojo|Brumoso|Sol|Cima|Llama|Estrella|Rayo|Ola|Sol de la tarde|Bruma de pinos|Ocaso de fuego|Aurora|Lluvia pasajera|Niebla marina');
  names('Ochre Gate|Sun Pool|Acacia Crown|Pine Gate|Split Boulder|Cinder Bluff|Red Gate|Ember Flats|Fire Crown|Ice Gate|Mirror Floe|Aurora Arch|Reed Gate|Baobab Bend|Thunder Bank|Cedar Gate|Tide Pool|Copper Inlet',
    'Puerta ocre|Poza del sol|Copa de acacia|Puerta de pinos|Roca partida|Risco de ceniza|Puerta roja|Llanos de brasa|Corona de fuego|Puerta helada|Témpano espejo|Arco de aurora|Puerta de juncos|Curva del baobab|Ribera del trueno|Puerta de cedro|Poza de marea|Ensenada de cobre');
  names('Brass Compass|Cinder Lantern|Ember Hourglass|Aurora Prism|Reed Satchel|Tide Token|Bronze|Silver|Gold|Diamond|Ivory|Legendary|Legend|Common',
    'Brújula de latón|Farol de ceniza|Reloj de brasa|Prisma de aurora|Bolsa de junco|Ficha de marea|Bronce|Plata|Oro|Diamante|Marfil|Legendario|Leyenda|Común');
  // Preserve the ability to search by the English name or by an unaccented Spanish name.
  const normalize=s=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const aliases={warthog:'jabalí africano facocero',elk:'alce ciervo',panda:'oso panda',spectacled:'oso andino',slothbear:'oso perezoso',spirit:'oso kermode',arcticfox:'zorro polar',deer:'ciervo',brownpanda:'oso panda marrón'};
  window.TimberlineMatch=(k,query,extra='')=>{
    const s=HuntRules.wildlife[k];
    return normalize([labels[s.name],labels[s.bearFamily],aliases[k],locale.text(extra)].filter(Boolean).join(' ')).includes(normalize(query));
  };
  names('Timberline Hunt home|‹ Back to Nico’s World Arcade|Hunting arcade|Game menu|Open range|Pursuits|Expeditions|Quick hunt|Trophy room|Trophy lodge|Mute sound|Enable sound|Wild pursuits|Expedition camp|Open expedition|Expedition trails|Choose an expedition|Hunting reserve|Start hunt|Track species|Choose a species to track|60 sec hunt|Best',
    'Inicio de Timberline Hunt|‹ Volver a la sala de juegos de Nico|Juego de caza|Menú del juego|Campo libre|Rastreo|Expediciones|Caza rápida|Sala de trofeos|Refugio|Silenciar|Activar sonido|Rastreo|Campamento|Ver expedición|Rutas de expedición|Elige una expedición|Reserva de caza|Iniciar caza|Rastrear especie|Elige una especie para rastrear|Caza de 60 s|Récord');
  names('Score|Time|Streak|Pause hunt|Tap an animal to shoot|Click an animal to shoot|Trail bonus|Field controls|Field mode|Hunt|Camera|Scout animals|Scout|Reload|Hunting grounds|How to play|Reserve filters|Choose a hunting ground|Close|Resume hunt|Finish hunt|Hunt paused|Hunt complete|Hunt again|Choose reserve|Got it|Miss|MISS|Reloading…|Reloading',
    'Puntos|Tiempo|Racha|Pausar caza|Toca un animal para disparar|Haz clic en un animal para disparar|Bono de ruta|Controles de campo|Modo de juego|Caza|Cámara|Explorar la fauna|Explorar|Recargar|Zonas de caza|Cómo jugar|Filtros de reservas|Elige una zona de caza|Cerrar|Reanudar|Terminar caza|Caza en pausa|Caza terminada|Cazar de nuevo|Elegir reserva|Entendido|Fallaste|FALLO|Recargando…|Recargando');
  names('Resume expedition|3 reserves · 3 field objectives|Checkpoint saved|3 legs|Bonus star|Expedition briefing|Completion reward|Continue trail|Start expedition|Checkpoint updated|Trail refreshed|Return to camp|Legend sighting|Leg complete|No missed shots|Time ran out|Retry leg|Leg timed out|New expedition patch|Expedition complete|Replay legend|View patches|Expedition paused|Resume leg|Finish all three legs|Finish within 30 seconds|Bag a target you tagged|Photograph the legend before bagging it',
    'Continuar expedición|3 reservas · 3 objetivos|Avance guardado|3 etapas|Estrella extra|Plan de expedición|Premio final|Seguir la ruta|Iniciar expedición|Avance actualizado|Ruta actualizada|Volver al campamento|Leyenda a la vista|Etapa completada|Sin fallos|Se acabó el tiempo|Reintentar etapa|Fin del tiempo|Nueva insignia de expedición|Expedición completada|Ver leyenda|Ver insignias|Expedición en pausa|Seguir etapa|Completa las tres etapas|Termina en 30 segundos|Captura un objetivo marcado|Fotografía a la leyenda antes de capturarla');
  names('Showcase|All|Photos|This reserve|Bears|Big game|Bear country|Logged|Woodland & tundra|Find an animal|Browse|All wildlife|Free hunt|Track a species|No matching animals.|Field guide|Trophy of the hunt|View plaque|Replay sighting|New reserve best|Points scored|Bagged|Accuracy|Best streak|Gifts & badges|Elephant, lion, polar bear…|Search animals|Search trophies|Prior hunts · weight unmeasured|Awaiting first trophy|No matching wildlife.|Find a species|Show',
    'Vitrina|Todo|Fotos|Esta reserva|Osos|Fauna mayor|Tierra de osos|Registrados|Bosque y tundra|Busca un animal|Explorar|Toda la fauna|Caza libre|Rastrear una especie|No hay coincidencias.|Guía de campo|Trofeo de la partida|Ver placa|Ver avistamiento|Récord de la reserva|Puntos obtenidos|Capturas|Precisión|Mejor racha|Regalos y medallas|Elefante, león, oso polar…|Buscar animales|Buscar trofeos|Cazas anteriores · sin peso|Sin trofeo todavía|No hay coincidencias.|Busca una especie|Mostrar');
  names('Postcard saved|Field tag|First trophy|New weight record|New length record|Trophy logged|Gift unlocked|Legendary gift|Legend logged|Tagged trophy|Trail bonus complete|Trail bonus earned|Complete|Checkpoint|Next|Equip gift|Moonstone protected your streak|Frame an animal and tap it|Camera ready · tap a target to tag it|Hunt ready · tap a target to bag it|Camera · tap wildlife to tag and photograph|Hunt · tap wildlife to shoot|Already tagged · switch to Hunt to bag it|Tagged · +75 if you bag this animal|Scout active · spot species and medal tiers|Legend on the trail',
    'Postal guardada|Marca de campo|Primer trofeo|Récord de peso|Récord de longitud|Trofeo registrado|Regalo desbloqueado|Regalo legendario|Leyenda registrada|Trofeo marcado|Bono conseguido|Bono de ruta ganado|Completado|Punto de control|Siguiente|Equipar regalo|La piedra lunar protegió tu racha|Encuadra un animal y tócalo|Cámara lista · toca para marcar|Caza lista · toca para capturar|Cámara · toca para marcar y fotografiar|Caza · toca un animal para disparar|Ya tiene marca · cambia a Caza para capturarlo|Marcado · +75 si lo capturas|Explorando · mira las especies y sus medallas|Leyenda en la ruta');
  names('Records|Open mount|Choose a trophy|Enter trophy room|Your trophy wall|Latest trophies|Hunt and reserve records|Most animals in one hunt|Longest hit streak|Legendary gifts|Unequip|Equip|Undiscovered|Collection badges|Field collection|Switch measurement units|Expedition patches|Weight|Length|Wild pursuit|Named legend|Species record|Heaviest|Longest|Hang plaque|Bear species|Reserves|Lifetime tally|‹ Trophy|Hang a plaque|Open display|‹ Showcase|Trophy replay|Replay fall|Done|‹ Photos|Field postcard|Developing postcard…|Save postcard PNG|lb / in',
    'Récords|Espacio libre|Elige un trofeo|Entrar a la sala|Tu muro de trofeos|Trofeos recientes|Récords de caza y reservas|Más capturas en una caza|Mayor racha de aciertos|Regalos legendarios|Quitar|Equipar|Por descubrir|Medallas de colección|Colección de campo|Cambiar unidades|Insignias de expedición|Peso|Longitud|Rastreo|Leyenda con nombre|Récord de especie|Más pesado|Más largo|Colgar placa|Especie de oso|Reservas|Total histórico|‹ Trofeo|Colgar una placa|Espacio libre|‹ Vitrina|Repetición del trofeo|Repetir caída|Listo|‹ Fotos|Postal de campo|Revelando postal…|Guardar postal PNG|lb / pulg');
  names('Great Hall|any animal|Bear Den|a bear|Safari Gallery|African wildlife|Hall of Legends|a named legend|Previous display|Next display|Range gallery|Leave room|Medal|Replay fall|Change trophy|Take down|Choose trophy|Find a trophy|Fill open displays|Back to room|On this display|No matching trophies.|Back to trophy room|Field postcards|Landscape unavailable|TIMBERLINE / FIELD POSTCARD',
    'Gran salón|cualquier animal|Guarida de osos|un oso|Galería safari|fauna africana|Salón de leyendas|una leyenda con nombre|Vitrina anterior|Vitrina siguiente|Galería|Salir de la sala|Medalla|Repetir caída|Cambiar trofeo|Retirar|Elegir trofeo|Buscar trofeo|Llenar vitrinas|Volver a la sala|En esta vitrina|No hay coincidencias.|Volver a los trofeos|Postales de campo|Paisaje no disponible|TIMBERLINE / POSTAL DE CAMPO');
  names('Outing in progress|Hunt now|Resume range|Explore range|Track a trophy|Light for your outing|Departure|Roaming grounds|Rush best|The crossing is here|First species record|Trophy collected|Display trophy|Range camp|Legendary migration|Gold exposure saved|Legend portrait|Field assignment|Swipe the scene or choose a lookout.|Gold exposure|Photo logged|Personal weight record|Crossing complete|Save picture|Choose another outing|Focusing|Choose your quarry|Pause|Survey lookout|Scout the range|Lookout surveyed|Resume|Trophy secured|First of its species|Trail lost|Legend claimed|Trophy claimed|It got away|Choose another hunt|Follow the legendary trail|Follow the next trail|Retry this trail',
    'Viaje en curso|Cazar|Continuar|Explorar|Rastrear trofeo|Luz para el viaje|Salida|Hábitats|Récord|Comenzó el cruce|Primer récord de especie|Trofeo conseguido|Exhibir trofeo|Campamento|Migración legendaria|Foto de oro guardada|Retrato de leyenda|Misión de campo|Desliza el paisaje o elige un mirador.|Foto de oro|Foto registrada|Récord personal de peso|Cruce completado|Guardar imagen|Elegir otro viaje|Enfocando|Elige tu objetivo|Pausa|Revisar mirador|Explora la zona|Mirador revisado|Continuar|Trofeo conseguido|Primero de su especie|Rastro perdido|Leyenda conseguida|Trofeo conseguido|Se escapó|Elegir otra caza|Seguir la ruta legendaria|Siguiente ruta|Reintentar ruta');
  names('None|Field gear|Trail in progress|Open dossier|Resume pursuit|Start pursuit|Master trail|Explorer trail|Switch pursuit difficulty|Field seal|Quarry dossiers|View record|Trailmaster crest|Awarded · On display in your Great Hall|Hunt board|Master|Explorer|Trail map|◆ You|Seal|+ Supplies|⚑ Lookout|Reach the lookout|Supplies|Seals|Moves|Undo last move|Lookout|The trail went quiet|Lookout paused|At the lookout|Retry encounter|Resume encounter|Enter clearing|Wild encounter|Pause pursuit|Shoot now|Wait for gold|Pursuit complete|Personal best|✓ Named trophy collected|Field photos|Gear unlocked|Trailmaster crest earned|Master trail unlocked|Back to dossiers|Last move undone.',
    'Ninguno|Equipo de campo|Ruta en curso|Ver ficha|Continuar rastreo|Iniciar rastreo|Ruta maestra|Ruta de exploración|Cambiar dificultad|Sello de campo|Fichas de rastreo|Ver récord|Emblema de guía|En exhibición en tu gran salón|Tablero de caza|Maestro|Explorador|Mapa de ruta|◆ Tú|Sello|+ Provisiones|⚑ Mirador|Llega al mirador|Provisiones|Sellos|Pasos|Deshacer paso|Mirador|Se perdió el rastro|Mirador en pausa|En el mirador|Reintentar|Reanudar|Entrar al claro|Encuentro salvaje|Pausar rastreo|¡Ahora!|Espera el oro|Rastreo completo|Récord personal|✓ Trofeo especial conseguido|Fotos de campo|Equipo desbloqueado|Emblema de guía ganado|Ruta maestra desbloqueada|Volver a las fichas|Último paso deshecho.');
  names('Back to lookout|Tap the moving animal|3 attempts|Take shot|Animal in sight|Return to lookout|Miss · try again|Miss · the animal is moving faster|First tracks|Herd crossing|Legend crossing|Shoot|Focus|Focus active|Use slow motion|New personal best|Crossing Rush|Play again|Legendary trophy|Miss · streak reset|◇ Ivory|Choose an animal for a close encounter.|The gold frame is yours.',
    'Volver al mirador|Toca el animal en movimiento|3 intentos|Disparar|Animal a la vista|Volver al mirador|Fallaste · inténtalo de nuevo|Fallaste · ahora se mueve más rápido|Primeras huellas|Cruce de la manada|Cruce legendario|Disparar|Enfoque|Enfoque activo|Cámara lenta|Nuevo récord personal|Cruce veloz|Jugar de nuevo|Trofeo legendario|Fallaste · se reinició la racha|◇ Marfil|Elige un animal para verlo de cerca.|El marco dorado es tuyo.');
  Object.assign(labels,{
    "Earn 80 extra points for each Gold or Diamond trophy.": "Gana 80 puntos extra con cada trofeo de oro o diamante.",
    "Carry six shots per reload.": "Seis oportunidades por recarga.",
    "Start each hunt with a third Scout charge.": "Inicia cada caza con una tercera exploración.",
    "Each Scout scan lasts eight seconds instead of five.": "Cada exploración dura ocho segundos en vez de cinco.",
    "Your first successful shot in each hunt earns 100 extra points.": "Tu primer acierto en cada caza suma 100 puntos extra.",
    "Hits in a streak of three or more earn 30 extra points.": "A partir del tercer acierto consecutivo, suma 30 puntos extra por acierto.",
    "Protect your streak from one miss per hunt.": "Conserva tu racha tras un fallo por partida.",
    "Add 150 points to each completed trail bonus.": "Suma 150 puntos a cada bono de ruta.",
    "Each ivory or legendary animal earns 60 extra points.": "Cada animal de marfil o legendario suma 60 puntos extra.",
    "Hits in a streak of two or more earn 25 extra points.": "Desde el segundo acierto consecutivo ganas 25 puntos extra por acierto.",
    "Every hunt opens with a free five-second Scout scan.": "Inicia cada partida con cinco segundos de exploración gratis.",
    "Your first Gold or Diamond trophy each hunt earns 125 extra points.": "Tu primer trofeo de oro o diamante de cada partida suma 125 puntos extra.",
    "Every bear earns 30 extra points.": "Cada oso suma 30 puntos extra.",
    "Reload in 0.65 seconds instead of 1.05.": "Recarga en 0.65 segundos en vez de 1.05.",
    "Eight Bears": "Ocho osos",
    "Bear Grand Slam": "Coleccionista de osos",
    "Land Giants": "Gigantes terrestres",
    "Safari Passport": "Pasaporte safari",
    "Diamond Club": "Club diamante",
    "Legend Keeper": "Guardián de leyendas",
    "Full Field Guide": "Guía completa",
    "Eastern Bears": "Osos de Oriente",
    "Master Naturalist": "Gran naturalista",
    "Log all eight living bear species.": "Registra las ocho especies de osos actuales.",
    "Log 20 different playable bear types.": "Registra 20 tipos de osos distintos del juego.",
    "Log both elephants, the hippo, rhino, giraffe, buffalo, eland and yak.": "Registra ambos elefantes, el hipopótamo, el rinoceronte, la jirafa, el búfalo, el eland y el yak.",
    "Log every African species.": "Registra todas las especies de África.",
    "Earn a Diamond medal.": "Gana una medalla de diamante.",
    "Collect every reserve’s legendary gift.": "Consigue el regalo legendario de cada reserva.",
    "Log 47 different animals.": "Registra 47 animales distintos.",
    "Log the brown giant panda, Formosan black bear, Bornean sun bear, and East Siberian brown bear.": "Registra el panda gigante café, el oso negro de Formosa, el oso malayo de Borneo y el oso pardo de Siberia oriental.",
    "Log every playable animal.": "Registra todos los animales del juego.",
    "Follow the elephant herds from the open savanna into the forest of the River Monarch.": "Sigue a los elefantes desde la sabana hasta el bosque del Monarca del Río.",
    "Start among grizzlies, cross Kodiak country, and find Northstar on the Arctic ice.": "Comienza entre osos grizzly, atraviesa Kodiak y encuentra a Estrella del Norte en el hielo del Ártico.",
    "Meet a riverbank leopard and a snow leopard before Sunmane enters the golden grass.": "Encuentra al leopardo de la ribera y al de las nieves antes de que Melena Solar aparezca entre los pastos dorados.",
    "Follow the pale bears through bamboo and cedar to the spectacled Stargazer in the cloud forest.": "Sigue a los osos de pelaje claro entre bambúes y cedros hasta dar con El Astrónomo, el oso de anteojos del bosque nuboso.",
    "An elephant with brass-colored tusks crosses the amber flats. Find the sun seals to reach his clearing.": "Un elefante de colmillos dorados cruza la llanura. Encuentra los sellos de sol para llegar al claro.",
    "An ash-blond grizzly appears between the cedars. Join the mountain seals to find his stretch of river.": "Un oso grizzly de pelaje cenizo se asoma entre los cedros. Reúne los sellos de montaña para encontrar su rincón del río.",
    "A lion with a copper mane moves through the red grass at dusk. Three fire seals mark his crossing.": "Un león de melena cobriza cruza los pastos rojos al anochecer. Tres sellos de fuego marcan su paso.",
    "A blue-white polar bear follows the lights over the ice shelf. Link the star seals under the aurora.": "Un oso polar blanco azulado sigue las luces sobre el hielo. Reúne los sellos de estrella bajo la aurora.",
    "A red-bristled warthog darts between the reed islands. Follow the lightning seals through the marsh.": "Un facóquero de cerdas rojas corre entre los juncos. Sigue los sellos de rayo por el pantano.",
    "A copper-coated Kodiak lingers where the river meets the tide. Trace the wave seals through the fog.": "Un oso de Kodiak de pelaje cobrizo espera donde el río se une al mar. Sigue los sellos de ola entre la niebla.",
    "Start each new trail with three extra supplies.": "Inicia cada ruta con tres provisiones más.",
    "Reveal the next step of a shortest route twice per trail.": "Dos veces por ruta, descubre el siguiente paso del camino más corto.",
    "Add six seconds to each clearing encounter.": "Suma seis segundos a cada encuentro en el claro.",
    "Widen the gold timing band in the clearing.": "Amplía la franja dorada en el claro.",
    "Each supply cache restores four moves.": "Cada depósito de provisiones repone cuatro pasos.",
    "Forgive the first mistaken tap in each pursuit.": "El primer toque equivocado de cada rastreo no cuenta.",
    "A long trunk and a pair of curved tusks.": "Una trompa larga y dos colmillos curvos.",
    "A deep mane and a dark tuft at the tip of the tail.": "Una melena abundante y un mechón oscuro en la punta de la cola.",
    "An upright tail and tusks above the snout.": "Una cola erguida y colmillos sobre el hocico.",
    "A broad brown bear with a heavy shoulder hump.": "Un oso café robusto con una gran joroba sobre los hombros.",
    "A silver-tipped hump rises just behind the head.": "Una joroba con puntas plateadas detrás de la cabeza.",
    "A dark neck beneath a tall rack of antlers.": "Un cuello oscuro bajo unas astas altas.",
    "An ivory coat, low head and a long neck.": "Pelaje de marfil, cabeza baja y cuello largo.",
    "A shaggy skirt of hair and downward-curving horns.": "Pelaje largo y cuernos curvados hacia abajo.",
    "A low white silhouette with a long, bushy tail.": "Una silueta baja y blanca con una cola larga y esponjada."
});
  names('Solo portrait|Wild pair|Full migration|Crossing Rush hunting field|Field tool|Galleries|Lookouts|Other game modes|Selected exhibit|Trophy lodge sections|Wildlife lookout|camp|closed|collected|open|lookout|supply cache|you are here|photographed|crossing legend|Trail|Crossing|Bear country|Tagged|Watch for|Previous|Record|Improved by|Display|Seal found at|Mark|Trophy|Reload|First|Gold exposure|Miss|Lookout surveyed|Focus|Score|Weight record|Different animal|Hunt ready|Next|Scout active|Camera ready|Trail bonus earned|Cinder Lantern|Ivory|Legendary migration|Panorama|Scan|Shot|Pause|Legend sighting',
    'Retrato individual|Pareja salvaje|Migración completa|Campo de Cruce veloz|Herramienta de campo|Galerías|Miradores|Otros modos de juego|Pieza seleccionada|Secciones del refugio|Mirador de fauna|campamento|cerrado|recogido|abierto|mirador|depósito de provisiones|estás aquí|con foto|leyenda del cruce|Ruta|Cruce|Tierra de osos|Marcado|Busca a|Anterior|Récord|Mejora de|Vitrina|Sello en|Marca|Trofeo|Recargar|Primero|Foto de oro|Fallaste|Mirador revisado|Enfoque|Puntos|Récord de peso|Otro animal|Caza lista|Siguiente|Exploración activa|Cámara lista|Bono ganado|Farol de ceniza|Marfil|Migración legendaria|Panorama|Exploración|Tiro|Pausa|Avistamiento legendario');
  Object.assign(labels,{
    'A wilderness hunting arcade. Hunt elephants, lions, bears, and more across worldwide pixel-art reserves, and collect record trophies and legendary gifts.':'Un juego de caza en reservas de todo el mundo. Explora los paisajes, consigue trofeos y colecciona regalos legendarios.',
    'Hunting field. Tap an animal to shoot in Hunt mode or tag it in Camera mode. Use arrow keys to aim and Space to shoot.':'Campo de juego. Toca un animal para capturarlo en modo Caza o marcarlo en modo Cámara. Usa las flechas y la barra espaciadora.',
    'Gallery floor. Swipe or use the arrow keys to walk through the displays.':'Galería. Desliza el dedo o usa las flechas para recorrer las vitrinas.',
    'Animal field. Arrow keys move your cursor. Space selects an animal.':'Campo de juego. Usa las flechas para mover el cursor y la barra espaciadora para elegir un animal.',
    'Panoramic field. Swipe or use left and right arrows to move.':'Panorama. Desliza el dedo o usa las flechas izquierda y derecha para moverte.',
    'Tap a moving animal. Keyboard: arrows to aim, Space to shoot.':'Toca un animal en movimiento. Con teclado, usa las flechas y la barra espaciadora.',
    'Tap the animal to shoot, or drag the sight over it and release.':'Toca el animal o arrastra el cursor sobre él y suéltalo.',
    'Tap an animal to shoot, or drag the sight and release.':'Toca un animal o arrastra el cursor y suéltalo.',
    'Use arrow keys to aim and Space to shoot.':'Usa las flechas y la barra espaciadora.',
    'This expedition changed in another tab. Return to camp to open the current checkpoint.':'La expedición cambió en otra pestaña. Vuelve al campamento para abrir el último punto de control.',
    'Completed legs, postcards and animal trophies are saved. Retry this leg with a fresh clock.':'Guardamos tus etapas, postales y trofeos. Reintenta esta etapa con el tiempo completo.',
    'Choose an opening encounter. Tracking also makes that animal appear more often.':'Elige el primer encuentro. El animal que rastrees aparecerá con más frecuencia.',
    'Tap or click an animal.':'Toca un animal o haz clic sobre él.',
    'Each 60-second hunt saves a weight, length, and medal for every animal you bag. Larger animals of the same type tend to weigh more.':'En cada partida de 60 segundos se guardan el peso, la longitud y la medalla de cada captura. Los ejemplares más grandes de una especie suelen pesar más.',
    'Switch to Camera':'Cambia a Cámara',
    'and tap wildlife to tag it, keep a postcard, and earn 50 points. Bag a tagged animal for 75 extra points.':'y toca un animal para marcarlo, guardar una postal y ganar 50 puntos. Captura un animal marcado para sumar 75 puntos extra.',
    'Tap Scout':'Toca Explorar',
    'to reveal species and medal tiers for five seconds. You start with two scans.':'para ver las especies y sus medallas durante cinco segundos. Empiezas con dos exploraciones.',
    'Find the named legend.':'Encuentra la leyenda.',
    'Bag three different species to trigger its crossing early, or watch for it late in the hunt. It earns a permanent equippable gift. Ivory animals score 3× and legends score 4×.':'Captura tres especies para adelantar su llegada o búscala al final. Su regalo se queda contigo. Los animales de marfil triplican los puntos y las leyendas los cuadruplican.',
    'Chain successful shots':'Encadena aciertos',
    'for up to 2× points. Complete the trail bonus for another reward. Reload early or let it reload when empty.':'para duplicar tus puntos. Completa el bono de ruta para obtener otro premio. Puedes recargar antes o esperar la recarga automática.',
    'Visit the Trophy lodge':'Visita el Refugio',
    'to compare records, hang plaques, replay sightings, and equip gifts.':'para comparar récords, colgar placas, repetir avistamientos y equipar regalos.',
    'Arrow keys aim, Space shoots, C switches camera, S scouts, R reloads, and Escape pauses.':'Flechas para mover el cursor, espacio para disparar, C para la cámara, S para explorar, R para recargar y Esc para pausar.',
    'Browser storage is unavailable. Trophies are available in this session.':'El navegador no permite guardar datos. Tus trofeos estarán disponibles durante esta sesión.',
    'Bag your first animal to earn a dated trophy. Tap an open mount to build your wall.':'Consigue tu primer trofeo con fecha. Toca un espacio libre para colocarlo en tu muro.',
    'Each reserve has a named legend. Bag it to keep its gift, then equip one for your next hunt.':'Cada reserva tiene su leyenda. Captúrala para obtener su regalo y equipa uno para tu próxima partida.',
    'Choose a mount. Replacing a plaque leaves its species records in the book.':'Elige un espacio. Si cambias una placa, sus récords se conservan en el libro.',
    'Bag an animal, then choose its plaque here.':'Captura un animal y elige su placa aquí.',
    'Choose a trophy from your collection to display here.':'Elige un trofeo de tu colección para exhibirlo aquí.',
    'Photograph the two traveling companions before collecting the legend to frame all three animals.':'Fotografía a ambos acompañantes antes de capturar a la leyenda para enmarcar a los tres.',
    'This display changed in another tab.':'La vitrina cambió en otra pestaña.',
    'Trophy returned to your collection.':'El trofeo volvió a tu colección.',
    'Tap an animal in camera mode to photograph it. The album keeps the rarest coat for each animal, then the highest medal and weight.':'Toca un animal en modo Cámara para fotografiarlo. El álbum da prioridad al pelaje más raro, después a la mejor medalla y al mayor peso.',
    'Your first field photo will appear here.':'Tu primera foto aparecerá aquí.',
    'The landscape could not load. Reopen the postcard to try again.':'No se pudo cargar el paisaje. Abre la postal para reintentarlo.',
    'Complete the crossing to frame a panorama.':'Completa el cruce para enmarcar un panorama.',
    'Watch elephants and lions roam the grasslands below Lion Rock.':'Observa elefantes y leones en la sabana al pie de la Roca del León.',
    'Follow elk and bears through the cedars of Salmon Ford.':'Sigue a los uapitíes y osos entre los cedros del Vado del Salmón.',
    'Look for polar bears and arctic foxes on the ice at Mirror Lagoon.':'Busca osos polares y zorros árticos en la helada Laguna Espejo.',
    'Follow elephants across the waterhole until the Sunmane pride appears at Lion Rock.':'Sigue a los elefantes por el aguaje hasta encontrar a la manada de Melena Solar en la Roca del León.',
    'Watch Kodiaks by the cedars and cross Salmon Ford to find Silverback on Granite Ridge.':'Observa a los osos de Kodiak y cruza el Vado del Salmón para encontrar a Lomo de Plata en la Cresta de Granito.',
    'Cross the blue ice with musk oxen and arctic foxes before Northstar reaches the Northern Arch.':'Cruza el hielo con los bueyes almizcleros y zorros árticos antes de que Estrella del Norte llegue al Arco del Norte.',
    'Tap the legend with Camera when the meter reads Gold.':'Con la cámara, toca la leyenda cuando el indicador marque Oro.',
    'Try another portrait when the meter reads Gold.':'Intenta otro retrato cuando el indicador marque Oro.',
    'This panorama is framed in your trophy room.':'Este panorama está enmarcado en tu sala de trofeos.',
    'Your gallery favors a fuller crossing, then a gold exposure, then a heavier legend.':'La galería prefiere un cruce más completo, luego una foto de oro y por último una leyenda de mayor peso.',
    'The hunt changed. Your latest checkpoint is open.':'La partida cambió. Se abrió tu último punto de control.',
    'Equip one item for your next new pursuit.':'Equipa un objeto para tu próximo rastreo.',
    'Complete all six pursuits to hang the crest in your Great Hall.':'Completa los seis rastreos para colgar el emblema en el gran salón.',
    'Out of supplies. Undo a move to try another route.':'Se acabaron las provisiones. Deshaz un paso e intenta otra ruta.',
    'Move one square up, down, left, or right. Collect the three seals in order, then reach the flag.':'Avanza una casilla hacia arriba, abajo, izquierda o derecha. Recoge los tres sellos en orden y llega a la bandera.',
    'Field photo saved. Watch for the gold timing band.':'Foto guardada. Espera la franja dorada.',
    'Animal tagged. Your album holds a higher-ranked photo.':'Animal marcado. Tu álbum ya tiene una foto mejor.',
    'Early or late. Tap when the marker is inside the gold band.':'Casi. Toca cuando el indicador esté en la franja dorada.',
    'All six named trophies logged. Your crest now hangs in the Great Hall.':'Registraste los seis trofeos especiales. Tu emblema ya está en el gran salón.',
    'Choose your first animal. Bring home two trophies to open the legendary trail.':'Elige el primer animal. Consigue dos trofeos para abrir la ruta legendaria.',
    'Fresh sign here. Check the herd.':'Hay huellas frescas. Revisa la manada.',
    'Tracks lead to the right.':'Las huellas van a la derecha.',
    'Tracks lead to the left.':'Las huellas van a la izquierda.',
    'Follow the moving animal. Other animals cost a shot.':'Sigue al animal en movimiento. Tocar otro te cuesta un intento.',
    'Spotted! Tap the animal to shoot.':'¡Lo encontraste! Toca el animal para capturarlo.',
    'The herd cleared the lookout.':'La manada salió del mirador.',
    'All three shots are spent.':'Agotaste los tres intentos.',
    'It slipped away. Try another sighting at the lookout.':'Se escapó. Busca otro avistamiento en el mirador.',
    'Try the next crossing for your first trophy.':'Prueba el siguiente cruce para conseguir tu primer trofeo.'
  });
  names('Acacia|Plains|Baobab|Basin|Kodiak|Coast|Shelf|Ember|Valley|Bluewater|Lake|Frostpine|Pass|Canopy|River|Cedar|Sound|Cloud|Terrace|Jade|Hollow|Sky|Plateau|Amber|Taiga|Monsoon|Grove',
    'Llanura|de acacias|Cuenca|del baobab|Costa|de Kodiak|boreal|Valle|de brasas|Lago|azul|Paso|helado|Río|selvático|Bahía|del cedro|Terraza|de nubes|Cuenca|de jade|Meseta|del cielo|Taiga|de ámbar|Bosque|del monzón');
  Object.assign(labels,{
    'Finish within two moves of the shortest route':'Termina con un máximo de dos pasos extra.',
    'Clear the encounter without a mistake or retry':'Supera el encuentro sin errores ni reintentos.',
    'Reopen this panorama to load its landscape.':'Vuelve a abrir el panorama para cargar el paisaje.',
    'Trailmaster crest, earned by completing all six wild pursuits':'Emblema de guía por completar los seis rastreos.',
    'Lantern':'Farol','1 seconds':'1 segundo','1 shot':'1 intento','1 shots':'1 intento','1 shots left':'Queda un intento',
    '1 hit streak':'1 acierto','1 Master clears':'1 victoria de maestro','1 completed':'1 completado','1 completed.':'1 completado.',
    '1 bagged':'1 captura','1 animals':'1 animal','1 seconds left on this leg.':'Te queda un segundo.',
    '1 seconds left in this hunt.':'Te queda un segundo.',
    'No missed shots':'Sin fallos','Weight record':'Récord de peso','Trail in progress':'Ruta en curso',
    'Start':'Iniciar','Best streak':'Mejor racha','Tagged':'Marcado','Sun seal':'Sello de sol',
    'Scout the range':'Explora la zona','Lodge':'Refugio','Hunt and reserve records':'Récords de caza y reservas'
  });
  const T=s=>locale.text(s);
  const byName=new Map(Object.keys(labels).map(name=>[name.toLowerCase(),labels[name]]));
  const lower=s=>(byName.get(s.toLowerCase())||T(s)).replace(/^./,v=>v.toLowerCase());
  const animal=s=>(['Plains zebra','Vicuña','Giraffe','Hare'].includes(s)?'una ':'un ')+lower(s);
  const object=s=>s.startsWith('El ')?'al '+s.slice(3):'a '+s;
  const words=Object.keys(labels).filter(s=>s.length>=3&&!/[.?!·]/.test(s)).sort((a,b)=>b.length-a.length);
  const phrases=new RegExp('(^|[^a-zA-Záéíóúñ])('+words.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![a-zA-Záéíóúñ])','g');
  const named=s=>s.replace(phrases,(_,prefix,v)=>prefix+labels[v]);
  const rules=[
    [/^(.*) Tap a lookout or swipe to scout\. Tap your quarry to spot it, then tap it again to shoot\.$/,(_,s)=>T(s)+' Toca un mirador o desliza para explorar. Toca el animal para localizarlo y vuelve a tocarlo para capturarlo.'],
    [/^Tap the animal to shoot, or drag the sight over it and release\. Use arrow keys to aim and Space to shoot\.$/,'Toca el animal o arrastra el cursor y suéltalo. Con teclado, usa las flechas y la barra espaciadora.'],
    [/^Choose an animal for a close encounter\. A photo of (.+) also counts\.$/,(_,s)=>'Elige un animal para verlo de cerca. También cuenta una foto de '+animal(s)+'.'],
    [/^Choose an animal for a close encounter\. The (.+) also counts\.$/,(_,s)=>'Elige un animal para verlo de cerca. También cuenta '+(s==='sun disc'?'el ':'la ')+lower(s)+'.'],
    [/^Hunt (.+) at (.+)\. Photograph the companions first for a fuller panorama\.$/,(_,v,p)=>'Captura a '+T(v)+' en '+T(p)+'. Fotografía primero a los acompañantes para completar el panorama.'],
    [/^Photograph the (.+) and (.+) to reveal (.+), then bag the legend\.$/,(_,a,b,c)=>'Fotografía '+animal(a)+' y '+animal(b)+' para revelar '+object(T(c))+'. Después captura a la leyenda.'],
    [/^(Photograph|Bag) the (.+) and (.+)\.$/,(_,v,a,b)=>(v==='Bag'?'Captura ':'Fotografía ')+animal(a)+' y '+animal(b)+'.'],
    [/^Find the (.+) mark above (.+)\. Tap the marked animal to photograph it, then time your shot\.$/,(_,s,a)=>'Busca el símbolo de '+lower(s)+' sobre '+T(a)+'. Toca el animal marcado para fotografiarlo y espera la franja dorada.'],
    [/^(.+) is tagged\. Tap the animal when the timing band lights up\.$/,(_,v)=>'Ya marcaste a '+T(v)+'. Toca el animal cuando se ilumine la franja.'],
    [/^(.+) slipped out of the clearing\. Your map is saved\.$/,(_,v)=>T(v)+' salió del claro. Guardamos tu mapa.'],
    [/^Different animal\. Look for the (.+) mark\.$/,(_,a)=>'Es otro animal. Busca la marca de '+lower(a)+'.'],
    [/^Hunt · Tap (.+) in the gold band$/,(_,s)=>'Caza · Toca a '+T(s)+' en la franja dorada'],
    [/^Camera · Photograph the (\w+) mark (.+)$/,(_,a,b)=>'Cámara · Fotografía la marca de '+lower(a)+' '+b],
    [/^A supply cache gives you (two|four) extra moves\.$/,(_,v)=>'Cada depósito te da '+(v==='two'?'dos':'cuatro')+' pasos extra.'],
    [/^Supply cache opened\. (Two|Four) moves restored\.$/,(_,v)=>'¡Provisiones! Recuperaste '+(v==='Two'?'dos':'cuatro')+' pasos.'],
    [/^Seal (.+) found\.$/,'Sello $1 encontrado.'],
    [/^Seal found at ([^.]+)(\.?)$/,(_,v,end)=>'Sello en '+T(v)+end],
    [/^(.+) seal$/,(_,v)=>'Sello de '+lower(v)],
    [/^(.+) mark, (.+)$/,(_,v,n)=>'Marca de '+lower(v)+', '+T(n)],
    [/^(.+) spotted\. Keep looking\.$/,(_,s)=>T(s)+' a la vista. Sigue buscando.'],
    [/^Look for movement near (.+)\.$/,(_,s)=>'Busca movimiento cerca de '+T(s)+'.'],
    [/^Watch for (.+) in the gold glow\.$/,(_,s)=>'Busca a '+T(s)+' en el resplandor dorado.'],
    [/^(.+) is already in your photo log\.$/,(_,s)=>'Ya tienes una foto de '+T(s)+'.'],
    [/^Switch to Camera to photograph (.+) first\.$/,(_,s)=>'Primero usa la cámara para fotografiar a '+T(s)+'.'],
    [/^([^·]+) earned a gilded panorama$/,(_,s)=>'Panorama dorado de '+T(s)],
    [/^([^·]+) has begun!$/,(_,s)=>'¡Comenzó '+lower(s)+'!'],
    [/^(.+) is in the clearing$/,(_,s)=>T(s)+' está en el claro'],
    [/^(.+) is now on display\.$/,(_,s)=>'Ya se exhibe '+T(s)+'.'],
    [/^Bring back (.+) to (fill this display|start this gallery)\.$/,(_,s,d)=>'Consigue '+T(s)+' para '+(d.startsWith('fill')?'llenar esta vitrina.':'iniciar la galería.')],
    [/^Your earlier hunt count is here\. Your next (.+) starts its measured records\.$/,(_,s)=>'Aquí está tu historial. Se empezarán a registrar las medidas cuando captures otro ejemplar de '+lower(s)+'.'],
    [/^Your first (.+) earns this species a plaque\.$/,(_,s)=>'Con tu primera captura de '+lower(s)+' obtendrás una placa.'],
    [/^(.+) record comparison$/,(_,s)=>'Comparación de récords de '+lower(s)],
    [/^(\d+) species with a new weight or length record\.$/,'Especies con nuevo récord de peso o longitud: $1.'],
    [/^(\d+) seconds left (?:on this leg|in this hunt)\.$/,'Te quedan $1 segundos.'],
    [/^(.+) expedition patch$/,(_,s)=>'Insignia de expedición '+T(s)],
    [/^(.+) patch$/,(_,s)=>'Insignia '+T(s)],
    [/^(.+) expedition$/,(_,s)=>'Expedición · '+T(s)],
    [/^(.+) revealed · Hunt mode ready$/,(_,s)=>T(s)+' a la vista · Caza lista'],
    [/^Ivory (.+) sighted · 3× points$/,(_,s)=>lower(s)+' de marfil a la vista · Puntos ×3'],
    [/^(\d+) \/ 12 on display$/,'$1 de 12 en exhibición'],
    [/^([^0-9]+) records$/,(_,s)=>'Récords de '+T(s)],
    [/^Weight record · up (.+)$/,(_,s)=>'Récord de peso · Aumentó '+T(s)],
    [/^(\d+) tagged$/,'$1 con marca'],
    [/^(\d+) (Bronze|Silver|Gold|Diamond)(?: \/ .+)?$/,named],
    [/^(.+) · (.+)$/,s=>s.split(' · ').map(T).join(' · ')],
    [/^([✓○◇★☆‹✦]) (.+)$/,(_,icon,s)=>icon+' '+T(s)],
    [/^(.+) \+ (.+)$/,(_,a,b)=>T(a)+' + '+T(b)],
    [/^(.+) \+(\d+)$/,(_,a,b)=>T(a)+' +'+b],
    [/^(.+) at (.+)$/,(_,a,b)=>T(a)+' en '+T(b)],
    [/^Ivory (.+)$/,(_,s)=>T(s)+' de marfil'],
    [/^(.+) tagged$/,(_,s)=>'Marcado: '+T(s)],
    [/^(.+) medal$/,(_,s)=>'Medalla de '+lower(s)],
    [/^(.+) photo$/,(_,s)=>'Foto de '+T(s)],
    [/^(.+) panorama$/,(_,s)=>'Panorama de '+T(s)],
    [/^(.+) collected\.$/,(_,s)=>'Conseguiste '+T(s)+'.'],
    [/^Display (\d+), (.+)$/,(_,n,s)=>'Vitrina '+n+', '+T(s)],
    [/^(Leg|Start leg|Camp after leg|Trail|Mount|Display|seal|Move to) (.+)$/,(_,s,v)=>({'Leg':'Etapa','Start leg':'Iniciar etapa','Camp after leg':'Campamento tras la etapa','Trail':'Ruta','Mount':'Espacio','Display':'Vitrina','seal':'sello','Move to':'Ve a'})[s]+' '+named(v.replace(' of ',' de '))],
    [/^(Hunt at|Track|Tracking|Explore|Equip|Unequip|Collect|Spot|Shoot|Tag|Hunt|Reach|Move from|Lookout) (.+)$/,(_,s,v)=>({'Hunt at':'Caza en','Track':'Rastrear','Tracking':'Rastreando','Explore':'Explora','Equip':'Equipar','Unequip':'Quitar','Collect':'Recoger','Spot':'Localiza','Shoot':'Captura','Tag':'Marca','Hunt':'Captura','Reach':'Llega a','Move from':'Mover de','Lookout':'Mirador'})[s]+' '+T(v)],
    [/^(.+) Seal$/,'$1 Sello'],
    [/^Scout ×(\d+)$/,'Explorar ×$1'],
    [/^Scan (\d+)s$/,'Explorar $1 s'],
    [/^Est\. (.*)$/,'Aprox. $1'],
    [/^([\d,.]+) in$/,'$1 pulg'],
    [/^Improved by (.+)$/,(_,s)=>'Mejora de '+T(s)],
    [/^\+([\d,.]+) points$/,'+$1 puntos'],
    [/^Personal best (.+)$/,'Récord personal $1'],
    [/^(\d+) of (\d+) stars$/,'$1 de $2 estrellas'],
    [/^(\d+) of 12 exhibits on display$/,'$1 de 12 piezas en exhibición'],
    [/^(\d+) open displays? filled\.$/,'Vitrinas llenas: $1.'],
    [/^(\d+) \/ 3 trophies collected on this trail\.$/,'$1 de 3 trofeos en esta ruta.'],
    [/^(\d+) \/ 3 lights collected$/,'$1 de 3 tipos de luz'],
    [/^(\d+) shots left$/,'Quedan $1 intentos'],
    [/^(\d+)% accuracy$/,'$1% de precisión'],
    [/^(\d+) hit streak$/,'Racha de $1 aciertos'],
    [/^([\d/,. ]+) (seconds|animals|attempts?|shots|trophies|trophy|bagged|points|uses?|crossings?|stars|completed\.?|legends|logged|records|wildlife logged|mounted|Master clears|clear|clears|selected|in log)$/,(_,n,k)=>n+' '+({seconds:'segundos',animals:'animales',attempt:'intento',attempts:'intentos',shots:'intentos',trophies:'trofeos',trophy:'trofeo',bagged:'capturas',points:'puntos',use:'uso',uses:'usos',crossing:'cruce',crossings:'cruces',stars:'estrellas',completed:'completados','completed.':'completados.',legends:'leyendas',logged:'registrados',records:'récords','wildlife logged':'especies registradas',mounted:'en exhibición','Master clears':'victorias de maestro',clear:'victoria',clears:'victorias',selected:'seleccionado','in log':'en el registro'})[k]],
    [/^([A-Za-z]+) best (.*)$/,(_,s,v)=>'Récord de '+({Explorer:'exploración',Master:'maestro',Range:'zona',Route:'ruta',Rush:'cruce'}[s]||lower(s))+' '+v],
    [/^New personal best\. Route best (.*)$/,'¡Nuevo récord personal! Récord de ruta $1'],
    [/^Fastest (.*)$/,'Mejor tiempo $1'],
    [/^(.+), (.+)$/,s=>s.split(', ').map(T).join(', ')],
    [/^(?:Heaviest|Best|Personal best|Prior|Previous|Record|Improved by|Legendary|Hunt|Miss|Trail|Weight record|Score|Next|Trophy|Field tag|Finish|Reload|Tagged|Open|Explorer|Seal|Gear|Scan|Complete|Move|First|Bonus star|Gift) .+$/,named]
  ];
  locale.add(labels,rules);
})();
