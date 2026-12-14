type Pair = [string,string];
type Point = [number,number,number];
export interface Part {
  key:string;
  name:Pair;
  fact:Pair;
  clue:Pair;
  // Anterior view. The person's left is on the viewer's right.
  point:Point;
  side:-1|1;
  row:number;
  reverse?:boolean;
}
export const layers=["organs","bones","muscles"] as const;
export type Layer=(typeof layers)[number];
export const atlas:Record<Layer,Part[]>={
  organs:[
    { key:"heart",name:["Heart","Corazón"],point:[.1,7.03,.5],side:1,row:33,
      fact:["Your heart is a strong muscle. With each beat, it pumps blood to your lungs and the rest of your body.","Tu corazón es un músculo fuerte. Con cada latido, bombea sangre a tus pulmones y al resto del cuerpo."],
      clue:["I pump blood with every beat.","Bombeo sangre con cada latido."] },
    { key:"brain",name:["Brain","Cerebro"],point:[.077,9.63,.591],side:1,row:13,
      fact:["Your brain helps you think, feel and remember. It sends messages through your spinal cord and nerves.","Tu cerebro te ayuda a pensar, sentir y recordar. Envía mensajes por la médula espinal y los nervios."],
      clue:["I help you think and remember. Your skull protects me.","Te ayudo a pensar y recordar. El cráneo me protege."] },
    { key:"lungs",name:["Lungs","Pulmones"],point:[-.57,7.22,.394],side:-1,row:23,
      fact:["Air enters your lungs when you breathe in. Oxygen moves into your blood, and carbon dioxide leaves when you breathe out.","Al inhalar, entra aire a tus pulmones. El oxígeno pasa a la sangre y al exhalar sale dióxido de carbono."],
      clue:["We fill with air when you breathe in.","Nos llenamos de aire cuando inhalas."] },
    { key:"liver",name:["Liver","Hígado"],point:[-.46,6.34,.419],side:-1,row:42,
      fact:["Your liver stores energy and makes bile, a liquid that helps digest fats. It sits mostly on your right side.","El hígado almacena energía y produce bilis, un líquido que ayuda a digerir las grasas. Está sobre todo en tu lado derecho."],
      clue:["I make bile to help digest fats.","Produzco bilis para ayudar a digerir las grasas."] },
    { key:"stomach",name:["Stomach","Estómago"],point:[.46,6.13,.53],side:1,row:52,
      fact:["Your stomach mixes food with digestive juices. Food travels from here to your small intestine.","Tu estómago mezcla la comida con jugos digestivos. De aquí pasa al intestino delgado."],
      clue:["I am a stretchy bag that mixes food with digestive juices.","Soy una bolsa elástica que mezcla comida con jugos digestivos."] },
    { key:"kidneys",name:["Kidneys","Riñones"],point:[-.48,5.89,-.276],side:-1,row:61,reverse:true,
      fact:["Near your back, two bean-shaped kidneys filter your blood. They turn extra water and waste into urine.","Cerca de tu espalda, dos riñones en forma de frijol filtran la sangre. Con el agua que sobra y los desechos forman la orina."],
      clue:["We look like beans and filter your blood.","Parecemos frijoles y filtramos tu sangre."] },
    { key:"gut",name:["Intestines","Intestinos"],point:[.14,5.28,.418],side:1,row:72,
      fact:["Your small intestine takes nutrients from your food. Your large intestine takes back more water.","El intestino delgado absorbe nutrientes de la comida. El intestino grueso recupera más agua."],
      clue:["We are long, folded tubes that take in nutrients and water.","Somos tubos largos y doblados que absorben nutrientes y agua."] },
  ],
  bones:[
    { key:"skull",name:["Skull","Cráneo"],point:[0,9.62,.622],side:-1,row:11,
      fact:["The bones of your skull make a strong case around your brain. Your lower jaw moves when you chew.","Los huesos del cráneo protegen tu cerebro como un casco. La mandíbula se mueve al masticar."],
      clue:["I form a hard shell around your brain.","Formo una cubierta dura alrededor del cerebro."] },
    { key:"ribs",name:["Ribs","Costillas"],point:[.56,7.168,.447],side:1,row:21,
      fact:["Your curved ribs form a cage around your heart and lungs. The cage moves as you breathe.","Tus costillas curvas forman una caja alrededor del corazón y los pulmones. La caja se mueve al respirar."],
      clue:["We curve around your chest to protect your heart and lungs.","Rodeamos tu pecho y protegemos el corazón y los pulmones."] },
    { key:"spine",name:["Spine","Columna"],point:[0,6.05,-.363],side:-1,row:34,reverse:true,
      fact:["Your spine is a stack of bones called vertebrae. They help you bend and protect your spinal cord.","Tu columna es una pila de huesos llamados vértebras. Te ayudan a doblarte y protegen la médula espinal."],
      clue:["My stack of vertebrae helps you bend your back.","Mi fila de vértebras te ayuda a doblar la espalda."] },
    { key:"arm",name:["Arm","Brazo"],point:[1.557,6.56,-.125],side:1,row:42,
      fact:["One long bone joins your shoulder to your elbow. Two bones below your elbow help you turn your palm up and down.","Un hueso largo une el hombro y el codo. Dos huesos debajo del codo te ayudan a girar la palma de la mano."],
      clue:["We connect your shoulder, elbow and wrist.","Unimos tu hombro, tu codo y tu muñeca."] },
    { key:"pelvis",name:["Pelvis","Pelvis"],point:[-.47,4.86,-.079],side:-1,row:54,
      fact:["Your pelvis links your spine to your legs. A round socket on each side holds the top of a thigh bone.","Tu pelvis une la columna con las piernas. A cada lado hay una cavidad donde encaja la parte superior del fémur."],
      clue:["I am the bony bowl between your spine and legs.","Soy el cuenco de huesos entre la columna y las piernas."] },
    { key:"femur",name:["Femur","Fémur"],point:[.716,3.53,.128],side:1,row:65,
      fact:["The femur is your longest bone. It runs from hip to knee and carries weight as you walk.","El fémur es tu hueso más largo. Va de la cadera a la rodilla y sostiene peso al caminar."],
      clue:["I am the longest bone, between your hip and your knee.","Soy el hueso más largo. Estoy entre la cadera y la rodilla."] },
    { key:"shin",name:["Lower leg","Pierna"],point:[-.492,1.46,.035],side:-1,row:78,
      fact:["Your shinbone is called the tibia. The thinner bone beside it is the fibula. Both meet your ankle.","El hueso de la espinilla se llama tibia. A su lado está el peroné, más delgado. Los dos llegan al tobillo."],
      clue:["We are the two bones between your knee and ankle.","Somos los dos huesos entre la rodilla y el tobillo."] },
  ],
  muscles:[
    { key:"biceps",name:["Biceps","Bíceps"],point:[1.423,7.078,.106],side:1,row:34,
      fact:["Bend your elbow to bring your hand closer to your shoulder. Your biceps shortens and pulls on a bone in your forearm.","Dobla el codo para acercar la mano al hombro. El bíceps se acorta y tira de un hueso del antebrazo."],
      clue:["I help bend your elbow.","Te ayudo a doblar el codo."] },
    { key:"shoulder",name:["Shoulder","Hombro"],point:[-1.31,7.765,.087],side:-1,row:17,
      fact:["The deltoid curves over your shoulder. It helps lift your arm out to the side, like a wing.","El deltoides cubre tu hombro. Te ayuda a levantar el brazo hacia un lado como un ala."],
      clue:["I cap your shoulder and help lift your arm to the side.","Cubro el hombro y te ayudo a levantar el brazo hacia un lado."] },
    { key:"back",name:["Back","Espalda"],point:[.478,7.821,-.54],side:1,row:14,reverse:true,
      fact:["Your trapezius stretches across your upper back. It helps you shrug your shoulders and move your shoulder blades.","El trapecio se extiende por la parte alta de la espalda. Te ayuda a encoger los hombros y mover los omóplatos."],
      clue:["I help you shrug your shoulders. Find me between your shoulder blades.","Desde atrás te ayudo a encoger los hombros."] },
    { key:"chest",name:["Chest","Pecho"],point:[-.51,7.49,.578],side:-1,row:37,
      fact:["Your chest muscles help move your arms forward and across your body. You use them when you hug a friend.","Los músculos del pecho te ayudan a mover los brazos hacia delante y a cruzarlos. Los usas al dar un abrazo."],
      clue:["I help you bring both arms together for a hug.","Te ayudo a juntar los brazos para dar un abrazo."] },
    { key:"abs",name:["Abs","Abdomen"],point:[.201,6.206,.762],side:1,row:53,
      fact:["Your abdominal muscles support your middle. You use them to bend forward or keep steady as you move.","Los abdominales sostienen el centro de tu cuerpo. Los usas al inclinarte hacia delante o mantener el equilibrio."],
      clue:["I help you curl your upper body toward your knees.","Te ayudo a acercar el pecho a las rodillas."] },
    { key:"quads",name:["Thigh","Muslo"],point:[-.67,3.6,.412],side:-1,row:63,
      fact:["Your quadriceps muscles straighten your knee. You use them to stand up from a chair or kick a ball.","Los cuádriceps estiran la rodilla. Los usas al levantarte de una silla o patear una pelota."],
      clue:["I help you straighten your knee to kick a ball.","Te ayudo a estirar la rodilla para patear una pelota."] },
    { key:"calf",name:["Calf","Pantorrilla"],point:[.59,1.85,-.436],side:1,row:78,reverse:true,
      fact:["Your calf muscles pull on your heel through the Achilles tendon. They help you stand on tiptoe.","Los músculos de la pantorrilla tiran del talón por medio del tendón de Aquiles. Te ayudan a ponerte de puntas."],
      clue:["I pull up your heel when you stand on tiptoe.","Levanto tu talón cuando te pones de puntas."] },
  ],
};
