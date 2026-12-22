import {band} from "./academyBank";
const prompts=[
["On the shelf","The cup is blue. It is above the clock. A green bowl is below the clock.","What is above the clock?","the cup/the bowl/the shelf itself","What is green?","the bowl/the clock/the cup","Is that your spoon?~No. Mine is in the drawer. The one on the chair is Ben’s.","Where is my spoon?","in the drawer/on the chair/on the table","Who has a spoon on the chair?","Ben/Kim/Dad","The cups ___ blue.","are/is/am"],
["On the farm","Two ducks swim. Three chickens run. A goat sleeps by a tree.","How many ducks are there?","two/three/five","Who is sleeping?","a goat/a duck/a chicken","What does the horse eat?~An apple in the morning and grass at night.","What comes first?","an apple/grass/hay","When does it eat grass?","at night/at lunch/in the morning","A goat ___ sleeping.","is/am/are"],
["A windy day","Ana has a pink hat. The wind takes it. It lands on a brown horse.","What does Ana lose?","a hat/a bag/a horse","Where does it land?","on a horse/on a fence/in the sea","Do you see the hat?~Yes. Tom has it now. He is near the gate.","Who has it now?","Tom/Ana/Mum","Where is he?","near the gate/in a tree/in a boat","He ___ a pink hat.","has/have/having"],
["At the zoo","A monkey holds a pear in one hand. Its baby is on its back. They sit on a big rock.","What is in the hand?","a pear/a baby/a rock","Where is the baby?","on a back/in the water/under a pear","Which animal do you like?~The tiger. My sister likes the little bear.","What do I like?","the tiger/the bear/the snake","Who likes the bear?","my sister/my dad/my uncle","We ___ looking at animals.","are/is/am"],
["Lunch","Ali puts cheese on bread. Jo puts eggs on rice. They eat under a tree.","What does Ali put on bread?","cheese/eggs/rice","Where do they eat?","under a tree/in a kitchen/by a boat","Would you like milk?~No, water please. And a banana.","What drink do I want?","water/milk/tea","What fruit do I ask for?","a banana/a pear/a peach","I want ___ egg.","an/a/two"],
["The race","Sue is on a bike. Max runs. Sue gets to the red flag first. They both smile.","Who wins?","Sue/Max/neither","What colour is the flag?","red/orange/black","Is your bike big?~No. It is small and it has a bell.","How big is the bike?","small/very big/long","What is on it?","a bell/a ball/a doll","Sue can ___ fast.","ride/rides/rode"],
["The beach","Dad has six shells. He gives two to Leo. Leo puts them in his yellow bucket.","What does Leo get?","two shells/six shells/a hat","Where does Leo put them?","in a bucket/in a bag/in his pocket","Is the sea cold?~Yes. I am on the sand with Mum.","How is the water?","cold/hot/warm","Who is on the sand with me?","Mum/Dad/Leo","I ___ on the sand.","am/are/be"],
["The bus","A girl in a green coat sits by the window. A boy in a red shirt stands by the door.","Who is standing?","the boy/the girl/the driver","What is green?","a coat/a shirt/a door","Is this our stop?~No. Get off at the shop, after the park.","Where do we get off?","at the shop/at the park/at school","Which comes first?","the park/the shop/the school","The boy ___ standing.","is/am/are"],
["A rainy walk","Pip has four little boots. He runs in the rain. One boot falls into a hole.","What falls?","a boot/a coat/a hat","Where does it fall?","into a hole/into a bag/on a bus","Is Pip a cat?~No, he is a little dog. He loves jumping.","What is Pip?","a dog/a cat/a bird","What does he love?","jumping/sleeping/reading","Pip ___ four boots.","has/have/having"]
];
const cases=[
 ["a bike library","borrowed bikes","people who rode every week","several regulars borrowed five bikes each","a public repair day","a mechanic was ill","Saturday","Tuesday","borrowers","repair bills"],
 ["a youth theatre","tickets issued","people who saw the play","many ticket holders never arrived","a costume sale","the hall flooded","Monday","Thursday","spectators","actors"],
 ["an online course","videos started","students who finished","a single student could replay the opening","a live lesson","the tutor lost her voice","Friday","Sunday","graduates","teachers"],
 ["a food project","parcels sent","families helped","some households received several deliveries","a cooking class","the kitchen needed repairs","Tuesday","Friday","households","drivers"],
 ["a music festival","concert admissions","individual listeners","one pass allowed entry to every performance","a drum workshop","the drums were late","Sunday","Wednesday","listeners","musicians"],
 ["a tree project","seeds planted","trees still alive","the first winter killed most seedlings","a garden tour","the river rose","Wednesday","Saturday","surviving trees","volunteers"],
 ["a sports club","practice bookings","players who attended","rain forced many sessions to be cancelled","a tennis match","the court was wet","Thursday","Sunday","players","coaches"],
 ["a book exchange","books donated","books taken home","most titles were still on the shelf","a reading circle","the library was closed","Friday","Monday","books in use","authors"],
 ["a science fair","stands booked","completed exhibits","several teams withdrew before opening","a rocket show","the wind was strong","Saturday","Wednesday","finished projects","judges"]
];
const grammar=[
 ["Yesterday the visitors ___ late.","were/are/was"],["She has lived here ___ July.","since/for/ago"],["We were tired, ___ we rested.","so/because/although"],["They have already ___ the map.","drawn/drew/draw"],["We look forward to ___ you.","seeing/see/saw"],["Only later ___ we learn why.","did/have been/were"],["Had I known, I ___ have objected.","would/will/can"],["No sooner had it begun ___ it ended.","than/when/as"],["We asked ___ the hall was open.","whether/what/which"]
];
export function alternate(track:number,n:number){
 const b=band(track),i=n-1;
 if(!b)return prompts[i].slice(1);
 const [topic,metric,goal,reason,event,cause,day,newDay,people,other]=cases[(i+track)%9];
 const [q,choices]=grammar[(i+track)%9];
 const young=b<=2;
 const text=young?"Our class planned "+event+" for "+day+". We had to change the day because "+cause+". We kept the same place. Everyone came on "+newDay+" instead.":
 "A report on "+topic+" counted "+metric+". The organisers wanted to know the number of "+goal+". In fact, "+reason+"."+(b>4?" The headline nonetheless described the figure as proof of impact. The auditor conceded the arithmetic while disputing what it purported to measure.":"");
 const audio=young?"Did you go by bus?~I wanted to, but the bus broke down. My aunt drove me to "+event+".~And afterwards?~I walked home with my friend "+["Sara","Dan","Kit","Pat","Lily","Ben","Alex","Mia","May"][i]+".":
 "Can we still hold "+event+" on "+day+"?~I wish we could, but "+cause+". We could manage "+newDay+".~I can do that if we keep the original price.~Agreed."+(b>=5?"~So the problem was financial?~Hardly. We could afford the original plan. We simply could not carry it out.":"");
 return [text,young?"When did it happen?":"What was counted?",young?newDay+"/"+day+"/never":metric+"/"+goal+"/"+other,
 young?"What changed?":b>=5?"Why does the auditor qualify the conclusion?":"What explains the gap?",young?"the day/the place/the class":reason+"/all figures were invented/the organisers ignored "+other,
 audio,young?"How did the speaker get there?":"What was agreed?",young?"by car/by bus/on foot":newDay+" at the same price/"+day+" at a higher price/an immediate cancellation",
 young?"Who walked home with the speaker?":"Why did plans change?",young?["Sara","Dan","Kit","Pat","Lily","Ben","Alex","Mia","May"][i]+"/an aunt/a teacher":cause+"/they ran out of money/there were too few "+people,
 young?["We ___ happy yesterday.","He ___ to school last week.","Did you ___ my note?","She is taller ___ I am.","There ___ two birds yesterday.","How ___ apples did you buy?","This bag belongs to me. It is ___.","They ___ playing now.","We went inside ___ it rained."][i]:q,
 young?["were/are/was","went/go/gone","get/got/gets","than/then/that","were/was/is","many/much/any","mine/my/I","are/am/is","because/but/or"][i]:choices]
}
