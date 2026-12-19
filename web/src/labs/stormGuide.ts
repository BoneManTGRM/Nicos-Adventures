// Each pair is English / Mexican Spanish. The model controls are illustrative,
// independent of the actions recommended for a real warning.
export const storms=[
  {
    name:["Tornado","Tornado"],controls:[["Wind speed","Viento"],["Funnel width","Ancho del embudo"]],
    ranges:[[90,350,210],[10,100,55]],units:["km/h","%"],
    science:["Air spins and rises in a tight column. Watch the dust climb. Funnel width alone cannot tell you wind speed.","El aire gira y sube en una columna. Mira cómo sube el polvo. El ancho por sí solo no indica la velocidad del viento."],
    risk:["Flying debris and broken glass can hit you even indoors.","Los objetos que salen volando y los vidrios rotos pueden golpearte incluso dentro de casa."],
    act:["Take shelter immediately in a sturdy building. Go to a basement or a small inside room on the lowest safe floor, away from windows. Cover your head and neck. In a mobile home, get to a sturdy shelter before the storm.","Refúgiate de inmediato en un edificio resistente. Ve al sótano o a un cuarto interior pequeño en el piso seguro más bajo, lejos de ventanas. Cubre cabeza y cuello. Si vives en una casa móvil, busca un refugio sólido antes de la tormenta."],
    quiz:["A tornado warning arrives. Which room?","Hay alerta de tornado. ¿Qué cuarto eliges?"],yes:["Interior bathroom without windows","Baño interior sin ventanas"],no:["Living room with glass doors","Sala con puertas de vidrio"],source:"tornado-during"
  },{
    name:["Hurricane","Huracán"],controls:[["Sustained wind","Viento sostenido"],["Eye size","Tamaño del ojo"]],
    ranges:[[119,290,190],[10,100,45]],units:["km/h","%"],
    science:["This Northern Hemisphere storm spins counterclockwise. The eye is calmer than the eyewall. Categories measure wind, not flooding.","En el hemisferio norte gira en sentido contrario al reloj. El ojo es más tranquilo que su pared. La categoría mide viento, no inundaciones."],
    risk:["Wind tears off roofs. Rain and seawater can flood whole neighborhoods. The calm eye can fool you into going out.","El viento arranca techos. La lluvia y el mar inundan barrios. La calma del ojo puede engañarte."],
    act:["Follow evacuation orders early with an adult. If told to shelter, stay inside away from glass and rising water. Stay there through the eye until officials give the all-clear.","Evacúa con un adulto en cuanto lo indiquen. Si debes resguardarte, quédate dentro, lejos de vidrios y del agua que sube. No salgas durante el ojo. Espera el aviso oficial."],
    quiz:["It suddenly gets quiet. What now?","De pronto hay calma. ¿Qué haces?"],yes:["Wait for the official all-clear","Esperar el aviso oficial"],no:["Go out to check the roof","Salir a revisar el techo"],source:"hurricane-action"
  },{
    name:["Wind","Viento"],controls:[["Wind speed","Velocidad"],["Gust strength","Ráfagas"]],
    ranges:[[5,140,58],[0,100,55]],units:["km/h","%"],
    science:["Gusts are short bursts of faster air. Double the speed and the air pushes about four times as hard on the same flat surface.","Las ráfagas son aumentos breves de velocidad. Al duplicar la velocidad, el aire empuja unas cuatro veces más sobre la misma superficie plana."],
    risk:["Branches break, signs fly loose and fallen power lines may still carry electricity.","Se rompen ramas, vuelan letreros y los cables caídos pueden tener corriente."],
    act:["Get inside a sturdy building, away from windows. Avoid trees and fallen wires. Tell an adult about a downed line from a safe distance.","Entra en un edificio resistente, lejos de las ventanas. Aléjate de árboles y cables caídos. Avisa a un adulto desde lejos."],
    quiz:["Where can you shelter from strong gusts?","¿Dónde te proteges de las ráfagas?"],yes:["Inside a sturdy building","En un edificio resistente"],no:["Under a tall tree","Bajo un árbol alto"],source:"wind-during"
  },{
    name:["Thunderstorm","Tormenta eléctrica"],controls:[["Rain intensity","Lluvia"],["Wind speed","Viento"]],
    ranges:[[5,100,65],[0,100,40]],units:["%","km/h"],
    science:["Moving ice and water help separate electric charges. Lightning heats the air so fast it expands and makes thunder.","El hielo y el agua en movimiento ayudan a separar cargas eléctricas. El rayo calienta el aire tan rápido que se expande y produce el trueno."],
    risk:["Lightning can strike far from the rain. An open shelter or a tree cannot protect you.","Los rayos caen incluso lejos de la lluvia. Un techo abierto o un árbol no te protege."],
    act:["Hear thunder? Go inside a substantial building or an enclosed hardtop car with windows shut. Avoid plumbing and plugged-in devices. Wait at least 30 minutes after the last thunder before going outside.","¿Oyes truenos? Entra en un edificio sólido o un auto cerrado con techo rígido y ventanas cerradas. Evita tuberías y aparatos enchufados. Espera al menos 30 minutos tras el último trueno antes de salir."],
    quiz:["You hear another rumble. When does the wait start?","Se oye otro trueno. ¿Desde cuándo cuentas?"],yes:["From the last thunder","Desde el último trueno"],no:["From the first raindrop","Desde la primera gota"],source:"lightning-tips"
  },{
    name:["River flood","Inundación"],controls:[["Rain in one hour","Lluvia en una hora"],["Water drained","Agua drenada"]],
    ranges:[[0,120,85],[0,120,30]],units:["mm","mm"],
    science:["Rain left after drainage fills this model basin. Try the same rain with two drainage settings. A real river also receives water from upstream.","La lluvia que queda después del drenaje llena esta cuenca. Prueba la misma lluvia con dos niveles de drenaje. Un río real también recibe agua de zonas más altas."],
    risk:["Moving water can sweep people and cars away. Muddy water hides holes and missing roads.","La corriente arrastra personas y autos. El agua turbia oculta hoyos y caminos destruidos."],
    act:["Move to higher ground immediately by a dry route. Never walk, swim or drive through floodwater. Avoid drains, bridges over rushing water and electrical equipment.","Ve de inmediato a un lugar alto por una ruta seca. Nunca cruces una inundación a pie, nadando ni en auto. Aléjate de desagües, puentes sobre corrientes fuertes y equipos eléctricos."],
    quiz:["Water covers the road. What do you do?","El agua tapa el camino. ¿Qué haces?"],yes:["Turn around and find high ground","Regresar y buscar terreno alto"],no:["Try to cross quickly","Intentar cruzar rápido"],source:"flood-during"
  },{
    name:["Blizzard","Ventisca"],controls:[["Wind speed","Viento"],["Blowing snow","Nieve en el aire"]],
    ranges:[[15,125,76],[5,100,74]],units:["km/h","%"],
    science:["Wind lifts loose snow and sweeps it across the road. Even after snowfall stops, blowing snow can hide the horizon.","El viento levanta nieve suelta y la arrastra por el camino. Aunque deje de nevar, puede ocultar el horizonte."],
    risk:["You can get lost in a whiteout. Wind speeds up heat loss and extreme cold can cause hypothermia.","Puedes perderte al no ver el camino. El viento acelera la pérdida de calor y el frío extremo puede causar hipotermia."],
    act:["Stay indoors, warm and dry. Delay travel. If stranded in a car, stay with it, call for help and stay visible. An adult must keep the exhaust clear of snow before running the engine to prevent carbon monoxide poisoning.","Quédate bajo techo, con ropa abrigada y seca. Aplaza el viaje. Si quedas atrapado en un auto, permanece en él, pide ayuda y hazte visible. Un adulto debe despejar la nieve del escape antes de encender el motor para evitar intoxicación por monóxido de carbono."],
    quiz:["You cannot see the road from a stranded car. What helps?","No ves el camino desde el auto atascado. ¿Qué ayuda?"],yes:["Stay with the car and call for help","Quedarse en el auto y pedir ayuda"],no:["Walk off to find a town","Ir a pie a buscar un pueblo"],source:"winter-during"
  },{
    name:["Storm surge","Marejada"],controls:[["Storm surge","Elevación por tormenta"],["Tide above reference","Marea sobre la referencia"]],
    ranges:[[0,600,235],[0,200,80]],units:["cm","cm"],
    science:["Wind pushes seawater toward shore. Add the surge to the tide to get this model’s water level. Waves can reach even higher.","El viento empuja agua hacia la costa. Suma la marejada y la marea para obtener el nivel del modelo. Las olas pueden llegar aún más alto."],
    risk:["Seawater can rush inland, cut off escape routes and carry heavy debris.","El mar puede avanzar tierra adentro, cortar rutas de salida y arrastrar objetos pesados."],
    act:["Follow evacuation orders early. Travel inland or to higher ground along designated routes with an adult. Stay away from beaches and flooded roads until officials say it is safe.","Evacúa en cuanto lo indiquen. Ve tierra adentro o a terreno alto por rutas oficiales con un adulto. Evita playas y caminos inundados hasta que las autoridades indiquen que es seguro."],
    quiz:["Officials order evacuation. When do you leave?","Las autoridades ordenan evacuar. ¿Cuándo sales?"],yes:["Now, using the marked route","Ahora, por la ruta indicada"],no:["When water reaches the door","Cuando llegue agua a la puerta"],source:"hurricane-action"
  },{
    name:["Fog","Niebla"],controls:[["Droplet density","Densidad de gotitas"],["Breeze","Brisa"]],
    ranges:[[0,100,62],[0,30,8]],units:["%","km/h"],
    science:["Fog is a cloud touching the ground. Tiny drops scatter light. Add more and watch the distant trees disappear.","La niebla es una nube que toca el suelo. Las gotitas dispersan la luz. Añade más y observa cómo desaparecen los árboles lejanos."],
    risk:["Drivers have less time to see a person, stopped vehicle or curve.","Los conductores tienen menos tiempo para ver a una persona, un auto detenido o una curva."],
    act:["Delay travel if possible. Stay off the roadway. Drivers should slow down, leave extra space and use low beams. If visibility fails, pull completely off the road in a safe place.","Aplaza el viaje si puedes. Aléjate de la carretera. Al conducir, reduce la velocidad, deja más distancia y usa luces bajas. Si no se ve, detente por completo fuera del camino en un lugar seguro."],
    quiz:["Which headlights help in fog?","¿Qué luces ayudan en la niebla?"],yes:["Low beams","Luces bajas"],no:["High beams","Luces altas"],source:"fog-driving"
  }
] as const;
