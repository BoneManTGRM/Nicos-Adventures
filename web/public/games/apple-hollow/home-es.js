(() => {
  'use strict';

  // Keep the English item IDs, prices, friendship levels and saved souvenirs untouched.
  const text = word => window.NicoLocale.text(word);
  const decor = {
    'Firefly lights': 'Luces de luciérnaga',
    'Moon chimes': 'Campanitas de luna',
    'Starflame bowl': 'Brasero de estrellas'
  };
  const projects = {
    'firefly lights': 'las luces de luciérnaga',
    'moon chimes': 'las campanitas de luna',
    'starflame bowl': 'el brasero de estrellas'
  };
  const apples = n => n + (+n === 1 ? ' manzana' : ' manzanas');
  const gifts = {
    'Apple Tart': 'Tarta de manzana',
    'Lantern Pin': 'Pin de farol',
    'Star Compass': 'Brújula estelar'
  };

  window.NicoLocale.add({
    ...decor,
    ...gifts,
    'A garland of little lanterns for the doorway.': 'Una guirnalda de farolitos para la entrada.',
    'Silver bells for the old apple branch.': 'Campanitas de plata para la rama del viejo manzano.',
    'A hearth that burns the color of moonlight.': 'Un fuego que brilla como la luz de la luna.',
    'Lantern': 'Farol',
    'Firefly': 'Luciérnaga',
    'North star': 'Estrella Polar',
    'His three eyes light up!': '¡Se le iluminan los tres ojos!',
    'He hums a little orchard song.': 'Tararea una canción del huerto.',
    'A happy rumble shakes his sweater.': '¡Ronronea tan feliz que le vibra el suéter!',
    'He leans in for another scratch.': 'Se acerca para que le rasques otro poquito.',
    'Back': 'Volver',
    'Dragon’s treehouse': 'La casa del dragón',
    'Pantry balance': 'Manzanas en la despensa',
    'pantry apples': 'manzanas',
    'Pet your dragon': 'Acaricia a tu dragón',
    'Pet dragon': 'Acariciar',
    'Flight keepsakes': 'Recuerdos de vuelo',
    'One seal for each route’s first feat.': 'Gana un sello con tu primera hazaña en cada ruta.',
    'Workshop': 'Taller',
    'Spend the apples you bring home to furnish the hollow.': 'Usa las manzanas que traigas para decorar tu casa.',
    'Walk to the village': 'Caminar a la aldea',
    'Fly for apples': 'Volar por manzanas',
    'Installed': 'En casa',
    'Gifts from the village': 'Regalos de la aldea',
    'Flicker’s lantern': 'Farol de Flicker',
    'Bronze Lantern Rescue medal': 'Medalla de bronce del Rescate de Faroles',
    'Silver Lantern Rescue medal': 'Medalla de plata del Rescate de Faroles',
    'Gold Lantern Rescue medal': 'Medalla de oro del Rescate de Faroles'
  }, [
    [/^Make · (\d+) apples$/, 'Crear · $1 manzanas'],
    [/^Make (Firefly lights|Moon chimes|Starflame bowl) for (\d+) apples$/, (_, item, n) =>
      'Crear ' + projects[item.toLowerCase()] + ' por ' + apples(n)],
    [/^Bring home (\d+) more apples? to make (firefly lights|moon chimes|starflame bowl)\.$/, (_, n, item) =>
      'Trae ' + apples(n) + ' más para crear ' + projects[item] + '.'],
    [/^(Firefly lights|Moon chimes|Starflame bowl) installed( in the treehouse\.|!)?$/, (_, item, ending) =>
      ending === '!' ? '¡Ya colocaste ' + projects[item.toLowerCase()] + '!' :
        ending ? 'Colocaste ' + projects[item.toLowerCase()] + ' en la casa del árbol.' : decor[item] + ' en casa'],
    [/^(Lantern Orchard|Bramble Brook|Moonrise Canopy) · (\d+) of 3 feats$/, (_, route, n) =>
      text(route) + ' · ' + n + ' de 3 hazañas'],
    [/^(Lantern Orchard|Bramble Brook|Moonrise Canopy), (Lantern|Firefly|North star) seal, (\d+) of 3 feats$/, (_, route, seal, n) =>
      text(route) + ', sello de ' + text(seal) + ', ' + n + ' de 3 hazañas']
  ]);

  window.NicoLocale.add({
    'Hollow Village': 'Aldea del Valle',
    'Leave village': 'Salir de la aldea',
    'Village path. Use the left and right arrow keys to stroll, or select a neighbor below.':
      'Camino de la aldea. Usa las flechas izquierda y derecha para caminar o elige a un vecino abajo.',
    'Your dragon': 'Tu dragón',
    'Tap the path to walk, or choose a neighbor to visit.': 'Toca el camino para caminar o elige a quién visitar.',
    'Village neighbors': 'Vecinos de la aldea',
    'Back to conversation': 'Volver a la plática',
    'Back to village': 'Volver a la aldea',
    'Chat': 'Platicar',
    'Play again': 'Volver a jugar',
    'New neighbor': 'Se acaban de conocer',
    'Friend · Level 1': 'Amigos · Nivel 1',
    'Good friends · Level 2': 'Buenos amigos · Nivel 2',
    'A closer friendship': '¡Cada vez más amigos!',
    'Apple Tart earned': 'Ganaste una tarta de manzana',
    'Lantern Pin earned': 'Ganaste un pin de farol',
    'Star Compass earned': 'Ganaste una brújula estelar',

    // Bram
    'Apple baker': 'Panadero',
    'Cider Crumb Bakery': 'Panadería Migas de Sidra',
    'Bake an apple tart': 'Hornear una tarta de manzana',
    'Come in out of the cool air! I have one last tart in the oven and only two claws to juggle these trays. Will you watch it for me?':
      '¡Pasa, que afuera hace frío! Me queda una tarta en el horno y con estas dos garritas apenas puedo cargar las charolas. ¿Me ayudas a cuidarla?',
    'There’s my baking partner! I saved the tiniest rolling pin for you. Listen to that apple filling bubble.':
      '¡Ya llegó mi ayudante de cocina! Te guardé el rodillo más chiquito. ¿Oyes cómo burbujea el relleno de manzana?',
    'I put two cups on the counter as soon as I saw your wings. The bakery is always warmer when you visit.':
      'En cuanto vi tus alas, puse dos tazas en el mostrador. La panadería siempre se siente más calientita cuando vienes.',
    'The trick to the red swirls? Leave the skin on just one apple. My grandmother showed me that.':
      '¿El secreto de las espirales rojas? Déjale la cáscara a una sola manzana. Me lo enseñó mi abuela.',
    'Pippa brings me lantern honey. I send back a tart, and somehow we both think we got the better deal.':
      'Pippa me trae miel de farol y yo le mando una tarta. ¡Los dos creemos que salimos ganando!',
    'This floury handprint on the door is mine. I was no taller than a teacup when I pressed it there.':
      'Esa manita de harina en la puerta es mía. Cuando la marqué ahí, apenas medía lo que una taza de té.',
    'Look at that golden crust! The first tart is yours. I wrapped it in a warm leaf so you can carry it home.':
      '¡Mira qué doradita quedó! La primera tarta es tuya. La envolví en una hoja calientita para que te la lleves a casa.',
    'You got the crust just right. I’ll leave this batch on the sill for the neighbors.':
      'Te quedó en su punto. Voy a dejar estas tartas en la ventana para los vecinos.',

    // Pippa
    'Lantern keeper': 'Farolera',
    'Glowleaf Workshop': 'Taller Hoja de Luz',
    'Light the lanterns': 'Encender los faroles',
    'These three lanterns are waking up, but they like to sing in order. Watch my lights, then play their little song back to me.':
      'Estos tres faroles se están despertando. Les gusta cantar por turnos. Fíjate en las luces y luego repite su canción.',
    'I know that wingbeat! The lanterns remember your song. Shall we teach them a new one tonight?':
      '¡Conozco ese aleteo! Los faroles se acuerdan de tu canción. ¿Les enseñamos otra esta noche?',
    'I left the workshop window open for you. Come listen. Our lanterns are humming all the way down the lane.':
      'Te dejé abierta la ventana del taller. Ven a escuchar. ¡Se oye a nuestros faroles tararear por toda la calle!',
    'See the one green wick? A sleepy firefly tucked in there last winter. Now it glows green every spring.':
      '¿Ves esa mecha verde? El invierno pasado se acurrucó ahí una luciérnaga con mucho sueño. Ahora brilla de verde cada primavera.',
    'At dusk I light the bakery lamp first. That tells Bram it’s time for the last batch of tarts.':
      'Al anochecer, primero prendo la lámpara de la panadería. Así sabe Bram que ya es hora de hornear las últimas tartas.',
    'If the wind shakes a lantern loose, turn it upside down. Its little light will lead you back to our door.':
      'Si el viento suelta un farol, ponlo de cabeza. Su lucecita te guiará de regreso a nuestra puerta.',
    'The whole lane is glowing! Here’s a Lantern Pin, made from a petal of our oldest lamp.':
      '¡Brilla toda la calle! Te regalo este pin de farol. Lo hice con un pétalo de nuestra lámpara más antigua.',
    'That’s the tune. See the windows lighting up, one after another? You did that.':
      '¡Esa es la melodía! ¿Ves cómo se iluminan las ventanas una tras otra? Tú lo lograste.',

    // Wisp
    'Star courier': 'Mensajero',
    'Starlight Post': 'Correo Estelar',
    'Map the stars': 'Unir las estrellas',
    'Special delivery from the night sky! Three stars have slipped off my map. Can you join them before the moon comes up?':
      '¡Entrega especial del cielo nocturno! Se me escaparon tres estrellas del mapa. ¿Puedes unirlas antes de que salga la luna?',
    'Just in time, sky partner. I’ve got a fresh chart, a full mailbag, and three bright dots that need a route.':
      '¡Llegas justo a tiempo! Tengo un mapa nuevo, una bolsa llena de cartas y tres puntitos brillantes que necesitan una ruta.',
    'When the clouds are thick, I follow the maps we made together. There’s always a little piece of you on my rounds.':
      'Cuando hay muchas nubes, sigo los mapas que hicimos juntos. En cada viaje me acompaña un pedacito de ti.',
    'This pocket is for letters. This one is for lost buttons. Stars have a funny way of finding both.':
      'Esta bolsa es para cartas. Esta otra es para botones perdidos. ¡Qué curioso que las estrellas siempre encuentren las dos cosas!',
    'Tonight’s smallest parcel is a single seed. It’s going to Pippa, who swears it will grow into a lantern.':
      'El paquete más chiquito de esta noche lleva una sola semilla. Es para Pippa, que jura que de ahí va a crecer un farol.',
    'My first route was from my pillow to the window. Even a star courier has to start somewhere!':
      'Mi primera ruta fue de la almohada a la ventana. ¡Hasta un mensajero de las estrellas tiene que empezar por algún lado!',
    'Every letter has a route home again. Take this Star Compass. Its needle always finds the village.':
      'Ya todas las cartas saben cómo llegar a casa. Toma esta brújula estelar. Su aguja siempre apunta a la aldea.',
    'Signed, sealed, and starlit! I’ll carry this chart on my next delivery.':
      '¡Firmado, sellado y lleno de estrellas! Me llevo este mapa a mi próxima entrega.'
  }, [
    [/^Friendship (\d+)$/, 'Amistad $1'],
    [/^Close friends · Level (\d+)$/, 'Grandes amigos · Nivel $1'],
    [/^(New neighbor|Friend · Level 1|Good friends · Level 2|Close friends · Level \d+) · (Apple Tart|Lantern Pin|Star Compass)$/,
      (_, rank, gift) => text(rank) + ' · ' + gifts[gift]],
    [/^Visit (Bram|Pippa|Wisp), (Apple baker|Lantern keeper|Star courier), (.+)$/,
      (_, name, role, rank) => 'Visita a ' + name + ', ' + text(role).toLowerCase() + ', ' + text(rank).toLowerCase()],
    [/^Talk to (Bram|Pippa|Wisp)$/, 'Hablar con $1'],
    [/^A gift from (Bram|Pippa|Wisp)$/, 'Un regalo de $1'],
    [/^(Bram|Pippa|Wisp) remembers your visit$/, '$1 se acuerda de tu visita'],
    [/^Back again\? (.+)$/, (_, intro) => '¡Qué gusto verte otra vez! ' + text(intro)]
  ]);

  window.NicoLocale.add({
    'Leaf':'Hoja',
    'Moon':'Luna',
    'Star':'Estrella',
    'Lantern song':'La canción de los faroles',
    'Watch three lanterns light up, then tap them in the same order. You can also use keys 1, 2 and 3.':
      'Mira cómo se encienden los tres faroles y tócalos en el mismo orden. También puedes usar las teclas 1, 2 y 3.',
    'Show the pattern':'Repetir la secuencia',
    'Watch Pippa’s lanterns.':'Fíjate en los faroles de Pippa.',
    'Your turn. Light the first lantern.':'Te toca. Enciende el primer farol.',
    'That was a different tune. Choose “Show the pattern” to hear Pippa’s song again.':
      'Esa fue otra melodía. Toca «Repetir la secuencia» para volver a escuchar la canción de Pippa.',
    'Bram’s tart oven':'El horno de Bram',
    'Pull out the tart when the moving needle reaches the golden band. Tap the button or press Space.':
      'Saca la tarta cuando la aguja llegue a la franja dorada. Toca el botón o presiona la barra espaciadora.',
    'Warming':'Se calienta',
    'Golden':'Dorada',
    'Too hot':'Se quema',
    'Take tart out':'Sacar la tarta',
    'Golden now!':'¡Ya se doró!',
    'The tart is warming in the oven.':'La tarta se está calentando en el horno.',
    'Watch for the golden band.':'Fíjate en la franja dorada.',
    'Try another tart':'Probar con otra tarta',
    'A little pale! Give the next tart longer in the oven.':'¡Le faltó un poquito! Deja la siguiente tarta más tiempo en el horno.',
    'Extra crispy! Pull the next tart out a little sooner.':'¡Quedó muy crujiente! Saca la siguiente tarta un poquito antes.',
    'Wisp’s star chart':'El mapa estelar de Wisp',
    'Trace or tap the numbered stars in order. On a keyboard, press 1, then 2, then 3.':
      'Desliza el dedo de una estrella a otra o tócalas en orden. Con el teclado, presiona 1, luego 2 y después 3.',
    'Begin at star 1.':'Empieza en la estrella 1.',
    'Constellation complete!':'¡Completaste la constelación!'
  }, [
    [/^(Leaf|Moon|Star) lantern, ([123])$/, (_, shape, n) => 'Farol de ' + text(shape).toLowerCase() + ', ' + n],
    [/^Light ([123]) of 3 · (Leaf|Moon|Star)$/, (_, n, shape) => 'Luz ' + n + ' de 3 · ' + text(shape)],
    [/^([12]) of 3 lit\. Choose the next lantern\.$/, 'Encendiste $1 de 3. Elige el siguiente farol.'],
    [/^Star ([123])$/, 'Estrella $1'],
    [/^Follow the chart to star ([123]) next\.$/, 'Sigue el mapa. Ahora toca la estrella $1.'],
    [/^Now trace to star ([123])\.$/, 'Ahora sigue hasta la estrella $1.']
  ]);
})();
