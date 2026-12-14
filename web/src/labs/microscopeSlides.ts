// Positions in a 960 × 960 coordinate system on the centered square of each photograph.
export const slides=[
  {
    id:"cells",title:["Cells","Células"],name:["Elodea leaf cells","Células de elodea"],
    parts:[
      {x:628,y:393,name:["Cell wall","Pared celular"],note:["Trace the line between two cells. The stiff walls help the cells keep their shape.","Sigue la línea entre dos células. Las paredes rígidas ayudan a las células a mantener su forma."]},
      {x:475,y:262,name:["Corner","Esquina"],note:["Several walls meet here. Can you trace a whole cell and get back to this corner?","Aquí se juntan varias paredes. ¿Puedes seguir el borde de una célula y volver a esta esquina?"]},
      {x:383,y:284,name:["Chloroplast","Cloroplasto"],note:["This little green oval is a chloroplast. It uses light to help the plant make sugar.","Este óvalo verde es un cloroplasto. Usa la luz para ayudar a la planta a producir azúcar."]}
    ],
    prompt:["Which shapes make the inside of a cell look green?","¿Qué figuras hacen que el interior de la célula se vea verde?"],
    answer:["The little oval chloroplasts. They contain a green pigment called chlorophyll.","Los cloroplastos ovalados. Tienen un pigmento verde llamado clorofila."]
  },
  {
    id:"leaf",title:["Leaf","Hoja"],name:["Leaf surface","Superficie de una hoja"],
    parts:[
      {x:366,y:350,name:["Wavy edge","Borde ondulado"],note:["The edges of these surface cells fit together like puzzle pieces.","Los bordes de estas células encajan como piezas de rompecabezas."]},
      {x:571,y:462,name:["Pore","Poro"],note:["Find the tiny slit. Gases pass through this opening in the leaf.","Busca la pequeña ranura. Por esta abertura de la hoja pasan los gases."]},
      {x:580,y:475,name:["Guard cells","Células oclusivas"],note:["Two curved cells control how wide the pore opens. Together with the pore, they form a stoma.","Dos células curvas controlan cuánto se abre el poro. Junto con el poro forman un estoma."]}
    ],
    prompt:["Can you find a second pore among the wavy cells?","¿Puedes encontrar otro poro entre las células onduladas?"],
    answer:["At 1×, look just left of the center. See another little slit between curved cells?","A 1×, mira a la izquierda del centro. ¿Ves otra ranura entre dos células curvas?"]
  },
  {
    id:"wing",title:["Wing","Ala"],name:["Butterfly wing","Ala de mariposa"],
    parts:[
      {x:672,y:231,name:["Scale","Escama"],note:["This blue shape is one tiny scale. At 1×, find its wide tip and narrow base.","Esta figura azul es una pequeña escama. A 1×, busca su punta ancha y su base angosta."]},
      {x:654,y:456,name:["Ridges","Crestas"],note:["Thin ridges run along this purple scale. Tiny structures like these can change how light bounces off the wing.","Unas crestas finas recorren esta escama morada. Estas estructuras pueden cambiar cómo se refleja la luz en el ala."]},
      {x:466,y:548,name:["Overlap","Superposición"],note:["Look at the gold tip lying across the purple scale. Other scales overlap like roof tiles.","Mira la punta dorada sobre la escama morada. Otras escamas se enciman como tejas."]}
    ],
    prompt:["How can you tell which scale is on top?","¿Cómo puedes saber cuál escama está encima?"],
    answer:["Follow the lines. The gold scale hides some of the purple lines underneath it.","Sigue las líneas. La escama dorada tapa algunas de las líneas moradas que están debajo."]
  },
  {
    id:"cloth",title:["Cloth","Tela"],name:["Nylon knit","Tejido de nailon"],
    parts:[
      {x:566,y:480,name:["Thread","Hilo"],note:["Follow this shiny thread. It bends to make loops that hold the fabric together.","Sigue este hilo brillante. Se curva para formar lazos que mantienen unida la tela."]},
      {x:670,y:532,name:["Loop","Lazo"],note:["This thread curves around another one. Look along the row for the next loop.","Este hilo se curva alrededor de otro. Sigue la fila para encontrar el siguiente lazo."]},
      {x:537,y:364,name:["Fibers","Fibras"],note:["Look for the fine strands running side by side. A bundle of these fibers makes a thread.","Busca las hebras delgadas que van una al lado de la otra. Un conjunto de estas fibras forma un hilo."]}
    ],
    prompt:["Why do dark triangles repeat across the cloth?","¿Por qué se repiten los triángulos oscuros en la tela?"],
    answer:["They are gaps between the loops. Follow the edges of one gap to see which threads make it.","Son huecos entre los lazos. Sigue el borde de un hueco para ver qué hilos lo forman."]
  }
] as const;
export type View={x:number;y:number;zoom:number};
export function boundView({x,y,zoom}:View):View{
  const z=Math.min(6,Math.max(1,zoom));
  const half=480/z;
  return {x:Math.min(960-half,Math.max(half,x)),y:Math.min(960-half,Math.max(half,y)),zoom:z};
}

// Points on the lens are fractions of the visible frame, measured from the top left.
// Anchor a pair of fingers to the same specimen detail as they move and spread.
export type Point = { x: number; y: number };
export function moveLens(view: View, from: Point, to: Point, scale: number): View {
  const zoom = Math.min(6, Math.max(1, view.zoom * scale));
  return boundView({
    x: view.x + 960 * ((from.x - .5) / view.zoom - (to.x - .5) / zoom),
    y: view.y + 960 * ((from.y - .5) / view.zoom - (to.y - .5) / zoom),
    zoom,
  });
}

// Same fit as object-fit:cover on a square. Export from the original pixels,
// rather than a screenshot of the smaller, circular phone viewport.
export function sourceRect(width:number, height:number, {x,y,zoom}: View) {
  const side = Math.min(width, height);
  const span = side / zoom;
  return {
    x: (width-side)/2 + side * x/960 - span/2,
    y: (height-side)/2 + side * y/960 - span/2,
    span,
  };
}
