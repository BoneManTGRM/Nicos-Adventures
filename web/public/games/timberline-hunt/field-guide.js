// One panorama, two light settings. Positions use a shared 2172 × 724 space.
export const places = {
  savanna: {name:'Savanna', scenes:['range/savanna', 'deluxe/ground-savanna'], banner:'deluxe/banner-savanna'},
  forest:  {name:'Forest',  scenes:['range/forest', 'deluxe/ground-forest'], banner:'deluxe/banner-forest'},
  ice:     {name:'Arctic',  scenes:['range/ice', 'deluxe/ground-ice'], banner:'deluxe/banner-ice'},
  island:  {name:'Kodiak Island', scenes:['kodiak', 'blue'], banner:'trails/north'},
};

// The first entry in each region is the introductory clue. The album stores
// stable IDs rather than strings so names and questions can change language.
export const animals = {
  elephant: {
    place:'savanna', x:715, feet:565, w:360, name:'African elephant',
    clue:'My nose is a long trunk. See my huge ears?',
    fact:'An elephant can pick up a tiny leaf with the tip of its trunk.',
    question:'How could I pick a leaf?', options:['With my trunk', 'With my ears'], correct:0,
  },
  zebra: {
    place:'savanna', x:270, feet:542, w:296, flip:true, name:'Zebra',
    clue:'I wear black and white stripes from head to hoof.',
    fact:'Each zebra has its own stripe pattern. Look closely to tell two zebras apart.',
    question:'Which detail helps you tell us apart?', options:['Number of legs', 'Pattern of stripes'], correct:1,
  },
  warthog: {
    place:'savanna', x:1130, feet:488, w:209, name:'Warthog',
    clue:'Look for a little wild pig with a flat snout.',
    fact:'A warthog pushes its strong snout through soil to dig up food like roots.',
    question:'Where could my snout find roots?', options:['In the soil', 'On a branch'], correct:0,
  },
  lion: {
    place:'savanna', x:1480, feet:534, w:300, flip:true, name:'Lion',
    clue:'I am a big cat with a fluffy mane.',
    fact:'A group of lions is a pride. Young lions called cubs can grow up together in a pride.',
    question:'What is a group of lions called?', options:['A flock', 'A pride'], correct:1,
  },
  buffalo: {
    place:'savanna', x:1940, feet:566, w:318, name:'African buffalo',
    clue:'Two thick horns curve out from my forehead.',
    fact:'A buffalo can cool off by wallowing in mud on a hot day.',
    question:'What could work like a cool bath?', options:['A mud puddle', 'Dry grass'], correct:0,
  },
  elk: {
    place:'forest', x:1070, feet:555, w:334, flip:true, name:'Elk',
    clue:'The antlers on my head look like tree branches.',
    fact:'A male elk sheds its antlers and grows a new set each year.',
    question:'What happens after my antlers fall off?', options:['I grow wings', 'I grow new ones'], correct:1,
  },
  blackbear: {
    place:'forest', x:375, feet:524, w:290, flip:true, name:'Black bear',
    clue:'I have a shiny black coat and no big shoulder hump.',
    fact:'Curved claws help black bears grip bark when climbing trees.',
    question:'What helps me hold on to bark?', options:['My small ears', 'My curved claws'], correct:1,
  },
  grizzly: {
    place:'forest', x:1770, feet:570, w:390, name:'Grizzly bear',
    clue:'My fur is brown. Look for a hump over my shoulders.',
    fact:'A grizzly has powerful muscles in its shoulder hump. They help it dig for roots.',
    question:'What is inside my hump?', options:['Strong muscles', 'A bag of water'], correct:0,
  },
  arcticfox: {
    place:'ice', x:1070, feet:511, w:252, name:'Arctic fox',
    clue:'I have a fluffy white tail and a pointy nose.',
    fact:'A white winter coat helps many Arctic foxes blend into snow. This trick is called camouflage.',
    question:'Where would my white fur blend in?', options:['In the snow', 'On dark rocks'], correct:0,
  },
  polar: {
    place:'ice', x:370, feet:568, w:422, flip:true, name:'Polar bear',
    clue:'Look for a huge white bear with wide paws.',
    fact:'A polar bear uses its big front paws like paddles when it swims.',
    question:'How do I push water behind me?', options:['With my tail', 'With my front paws'], correct:1,
  },
  muskox: {
    place:'ice', x:1810, feet:540, w:352, name:'Musk ox',
    clue:'My dark coat hangs down like a shaggy blanket.',
    fact:'A musk ox keeps warm with two layers of fur. Soft wool hides under long outer hairs.',
    question:'What is under my long coat?', options:['Warm wool', 'Smooth scales'], correct:0,
  },
  kodiak: {
    place:'island', x:1120, feet:612, w:450, name:'Kodiak bear',
    clue:'I live on islands in Alaska. Find my cinnamon coat!',
    fact:'Kodiak bears are brown bears from a group of islands in Alaska. A group of islands is an archipelago.',
    question:'What is an archipelago?', options:['A row of trees', 'A group of islands'], correct:1,
  },
};
