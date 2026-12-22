import {units} from "./academyUnits";
import {band,mix,rules,school} from "./academyBank";
export type Task={q:string;options?:string[];key?:string;lines?:string[];text?:string;pic?:string;min?:number;max?:number;oral?:boolean;id:string;hint?:string};
export const timings=[
 [20,20,25,20,0,5,4],[25,25,35,30,0,7,4],[25,25,44,40,0,9,4],
 [25,30,32,60,0,10,2],[25,30,32,45,45,12,4],[30,40,52,75,80,14,4],[30,40,56,90,90,15,4],[30,40,53,90,90,16,3]
];
const names="Ben Kim Alex Anna Pat Hugo Mia Tom Lucy Jo".split(" ");
const venues=["park","pool","library","museum","farm","beach","shop","station","café","theatre"];
const events=["a concert","a race","a picnic","an art show","a treasure hunt","a book swap","a dance","a boat trip","a competition","a play"];
const objects=["kite","bag","book","ball","hat","phone","watch","cup","pen","bike"];
const pics=["🪁","🎒","📘","⚽","🧢","📱","⌚","☕","🖊️","🚲"];
const colours=["red","green","blue","yellow","orange","purple"],dots=["🔴","🟢","🔵","🟡","🟠","🟣"];
const debate=["free public transport","longer library hours","outdoor lessons","volunteer work","community gardens","free museum entry","a car-free centre","team sports","online learning","a music festival"];
const conversations=[
 ["You said your model failed. Why are you smiling?","It failed on Tuesday. On Friday we showed everyone why. Three teams changed their designs after our talk.","What made the speaker happy?","Others learnt from the mistake.","The model won first prize.","Everyone copied the model."],
 ["Are you going to print the interview?","Only if the captain agrees. She was talking to me as a friend, and printing her words without asking would be unfair.","What is needed first?","permission","a photograph","a new captain"],
 ["Did you stop playing the piano?","I still play every day. I just moved my lessons to Friday so I can practise with the band on Thursdays.","What changed?","the lesson day","the instrument","the band members"],
 ["Why take the early train? The museum opens at ten.","It does. The later train gets us there at ten too, but one small delay and we miss the only guided tour.","Why leave early?","to allow extra time","to save money","to visit a second museum"],
 ["Should we give prizes to the fastest runners?","Certainly. But someone who finishes last could have improved more than anyone else. Let's give a prize for that too.","What additional prize does the speaker suggest?","personal progress","team size","best uniform"],
 ["Nobody is taking the new books home.","Look at the seats by the window. Every one of those readers is holding a new book. We need to count more than loans.","What is wrong with the figures?","They miss reading on site.","They count a loan twice.","They include old books."],
 ["Have you forgotten your lines?","I know every word. When I look out at all those faces my mind goes blank. Can we practise with a few friends watching?","What makes the speaker nervous?","an audience","a long script","a new costume"],
 ["Nearly everyone who voted wanted a longer lunch.","True, but we only asked the people eating in the hall. What about the children who go home?","What is the second speaker questioning?","who was included","the price of lunch","the counting method"],
 ["The plants in the shade grew taller. Can we say they prefer shade?","Those pots also got more water. Next time let's measure the water and keep it the same for both groups.","Why repeat the test?","Two things changed at once.","The plants died.","They forgot to measure height."],
 ["Did dividing the work save time?","At first. Then we discovered that each of us had used a different scale. Putting the maps together took longer than drawing them.","What should they have agreed on earlier?","how to measure distances","who would draw each map","when to hand it in"]
];
export function dialogue(track:number,f:number,i:number):Task{
 const b=band(track),offset=Math.floor(i/10),n=(i+offset+f*3+track)%10,a=names[n],x=venues[(i*3+offset+f)%10],y=venues[(i*3+offset+f+2)%10],z=venues[(i*3+offset+f+5)%10],item=objects[(f+i*7)%10],time=2+(i+offset+f)%5,price=3+(i*3+offset+f)%9;
 const plan=(track>=8?school:events)[(i+f)%10],id="dialogue:"+track+":"+f+":"+i;
 const row=(lines:string[],q:string,options:string[])=>({lines,q,options,id});
 if(i<10&&(track>=8||b>=4)){
  const [first,reply,q,correct,no,other]=conversations[(i+f)%10];
  const lines=[first,reply];
  if(b>=5)lines.push("What would you say to someone who thinks that was obvious from the outset?","It is easy to say that now. At the time we were all working from incomplete information. The important thing is to notice when a reasonable assumption is no longer supported by the facts.");
  return row(lines,q,[correct,no,other])
 }
 if(b<3){
  const c=colours[(i+f)%6],d=colours[(i+f+1)%6];
  switch(i%5){
   case 0:return row(["Where is "+a+"?","At the "+x+". I am at the "+y+"."],"Where is "+a+"?",[x,y,z]);
   case 1:return row(["Is this your "+item+"?","No, mine is "+c+". That one is "+d+"."],"Which colour does the speaker want?",[c,d,colours[(i+f+3)%6]]);
   case 2:return row(["Do you have "+time+" books?","Yes, and "+price+" pens."],"How many books?",[time+"",time+1+"",time+2+""]);
   case 3:return row(["What is your name?",a+". "+a.toUpperCase().split("").join(", ")+".","Thank you!"],"Who is talking?",[a,names[(n+1)%10],names[(n+3)%10]]);
   default:return row(b?["We went to the "+x+" first.","Then where did you go?","To the "+y+". We left before lunch and ate at the "+z+"."]:["I am at the "+y+".","Where is your lunch?","At the "+z+"."],b?"Where did they eat?":"Where is lunch?",[z,x,y]);
  }
 }
 if(i>=20&&b>=5){
  const [first,reply]=conversations[(i+f+3)%10];
  const endings=[
   ["Are you sure the committee will take that on board?","They have an impressive record of thanking us for suggestions and filing them away indefinitely.","sceptical about action","delighted by rapid change","unaware of past practice"],
   ["So you would repeat the experience?","Only if we agreed in advance who would be accountable. Without that, even the best proposals tend to drift.","open to a conditional repeat","unconditionally enthusiastic","opposed to any further attempt"],
   ["Did the criticism surprise you?","The substance was fair enough. What I could have done without was finding out through a public announcement.","accepts the point but questions the delivery","rejects the criticism entirely","welcomes the publicity"],
   ["Is the new plan a success then?","We have a promising first week. Extrapolating from that to a whole year strikes me as premature.","cautious about generalising","certain of long-term success","convinced the plan has failed"],
   ["Would you call the change a compromise?","If you like. From where I stand only one side has actually given anything up.","doubts that concessions were mutual","praises both sides equally","believes nothing changed"]
  ][(i+f)%5];
  return row([first,reply,...endings.slice(0,2)],"What is the second speaker’s final attitude?",endings.slice(2))
 }
 const intro="About "+plan+", "+a+" called. The "+x+" is closed. Can we meet at the "+y+" instead?";
 const post=b>4?["I thought the organisers had ruled that out.","They had, until a volunteer offered to supervise. Even so, without written permission we may still have to cancel."]:[];
 switch(i%5){
 case 0:return row([intro,"Yes. I will tell the people waiting at the "+z+".",...post],"Which meeting place is proposed?",[y,x,z]);
 case 1:return row(["Does "+plan+" start at "+time+"?","Only for helpers. Visitors come an hour later.","And we finish at "+(time+3)+"."],"When should visitors arrive?",[time+1+"",time+"",time+3+""]);
 case 2:return row(["I put aside "+(price+2)+" pounds for "+plan+".","You only need "+price+".","Does that include the bus?","No, that costs one pound extra."],"Total cost including travel?",[price+1+"",price+"",price+2+""]);
 case 3:return row([a+" suggested advertising "+plan+" at the "+x+".","The noticeboard there is full. The "+y+" has space.","Fine. Can you take a poster there?"],"Why change locations?",["There is no room.","The poster costs too much.","The event was cancelled."]);
 default:return row([intro,"Possibly. Can we ask the manager first?",...post],b>4?"What remains uncertain?":"What should happen next?",b>4?["whether approval will come","who will supervise","whether the first site is open"]:["ask for permission","cancel immediately","print invitations"]);
 }
}
const formation=[
 ["DECIDE","The final ___ rests with the judges.","decision"],
 ["EVIDENT","There was no convincing ___ of fraud.","evidence"],
 ["RELY","We questioned the ___ of the data.","reliability"],
 ["OBEY","The protest was an act of civil ___.","disobedience"],
 ["SUSTAIN","The project needs a financially ___ model.","sustainable"],
 ["EQUAL","The gap between rich and poor illustrates economic ___.","inequality"],
 ["SIGNIFY","The results were statistically ___.","significant"],
 ["PREDICT","The weather changed ___ throughout the day.","unpredictably"],
 ["JUSTIFY","They offered no ___ for their decision.","justification"],
 ["PERCEIVE","The change in tone was almost ___.","imperceptible"],
 ["CONCLUDE","The study yielded no ___ evidence.","conclusive"],
 ["AVOID","The delay was regrettable but entirely ___.","avoidable"],
 ["COMPLY","The inspection confirmed full ___ with safety rules.","compliance"],
 ["OBJECT","There were several ___ to the plan.","objections"],
 ["ADMIT","The museum charges no ___ fee.","admission"],
 ["ASSESS","The survey prompted a fresh ___ of risk.","assessment"],
 ["RELEVANT","I cannot see the ___ of that point.","relevance"],
 ["INTERPRET","The poem lends itself to multiple ___.","interpretations"],
 ["RESPOND","Her thoughtful ___ surprised me.","response"],
 ["KNOW","He denied any prior ___ of the incident.","knowledge"],
 ["THINK","The proposal calls for a radical ___ of policy.","rethink"],
 ["WISE","She questioned the ___ of the investment.","wisdom"],
 ["RESIST","The measure met with fierce ___.","resistance"],
 ["STRONG","Regular exercise can ___ your muscles.","strengthen"]
];
const transforms=[
 ["The announcement surprised the team.","ABACK","The team ___ the announcement.","was taken aback by"],
 ["They hardly ever visit us.","SELDOM","Only very ___ us.","seldom do they visit"],
 ["Nobody expected us to win.","ODDS","We won ___ .","against all odds"],
 ["You should reconsider your decision.","WORTH","It ___ your decision.","is worth reconsidering"],
 ["The rain prevented us from leaving.","DUE","We could not leave ___ rain.","due to the"],
 ["My aunt looks after me.","CARE","My aunt ___ me.","takes care of"],
 ["They postponed the vote.","PUT","The vote ___ .","was put off"],
 ["I do not intend to resign.","INTENTION","I have ___ resigning.","no intention of"],
 ["The rumour is completely false.","TRUTH","There is ___ the rumour.","no truth in"],
 ["The plan is unlikely to succeed.","LITTLE","The plan has ___ success.","little chance of"],
 ["Although it rained, we went out.","SPITE","We went out ___ the rain.","in spite of"],
 ["I last saw Leo in May.","SINCE","I have ___ May.","not seen Leo since"],
 ["The hall was so full that we left.","SUCH","It ___ hall that we left.","was such a full"],
 ["People think the house is empty.","THOUGHT","The house ___ empty.","is thought to be"],
 ["I regret missing the concert.","WISH","I ___ the concert.","wish I had attended"],
 ["They forced us to wait.","MADE","We ___ wait.","were made to"],
 ["I have never seen a bigger wave.","EVER","It is the biggest wave I ___.","have ever seen"],
 ["She continued despite the noise.","ON","She ___ despite the noise.","carried on"],
 ["Perhaps Ana forgot the map.","MAY","Ana ___ the map.","may have forgotten"],
 ["We should leave now.","TIME","It is ___ now.","time we left"]
];
export function paper(track:number,f:number){
 const b=band(track),page=units[b], [lc,lm,rc,rm,wm,sm,sc]=timings[b],topic=(track>=8?school:debate)[f],a=names[f],obj=objects[f],pic="🧒 "+pics[f]+"  →  🌧️ 💨  →  🐕 "+pics[f];
 const open=(q:string,min:number,max=0,image="",text=""):Task=>({q,min,max,pic:image,text,id:q});
 const writes=[
 [open("Name the object. Write one word.",1,0,pics[f])],
 [open("Write two sentences about this picture.",4,0,pic)],
 [open("Write a story about the three pictures.",20,0,pic)],
 [open("Email "+a+" about "+topic+". Suggest a place and time. Say what to bring.",25),open("Tell the story in the pictures.",35,0,pic)],
 [open("Answer "+a+"’s email. ‘What do you think about "+topic+"? Can you help on Saturday? What could you bring? Where shall we meet?’",90,110),open("Write an article about "+topic+" or a story beginning ‘I recognised the "+obj+" at once.’",90,110)],
 [open("Should our community support "+topic+"? Write an essay about costs, benefits for young people and one idea of your own.",140,190),open("Write a review of a film about "+topic+" or a letter suggesting improvements to the organisers.",140,190)],
 [open("A panel discussed "+topic+". Compare two effects from access, costs and wellbeing. Argue which matters more in an essay.",220,260),open("Write a report on a trial of "+topic+" with recommendations or a proposal to fund a second trial.",220,260)],
 [open("Summarise and evaluate both views on "+topic+". Integrate your own perspective in an essay.",240,280,"","A. Advocates of "+topic+" tend to lead with the number of people who took part in the pilot. Yet attendance is a poor guide to the value of the initiative. Those who came were already well served by public investment. If access was the aim, the crucial testimony belongs to those who stayed away. A smaller project, designed with them, might deliver considerably more.\n\nB. Demanding proof of universal benefit before renewing a popular experiment sets an impossible standard. The first volunteers provide a network that later participants can draw on. Abandoning the programme would squander that trust. The sensible course is to preserve the experiment while testing modest changes in how it is promoted."),open("Review two documentaries about "+topic+" for a cultural magazine, assessing how each shapes public opinion. Alternatively write a report evaluating consultation on this policy.",280,320)]
 ][b];
 const reading:Task[]=Array.from({length:rc-(wm?0:writes.length)},(_,i)=>{
  const group=Math.floor(i/5),k=(group+f*3+i%5*2)%page.length,u=page[k],r=rules[b][(f+Math.floor(i/5))%10],ex=r.examples[(Math.floor(group/10)+f)%2],id="read:"+track+":"+f+":"+i;
  const j=(group+f+i%5)%10,c=(i+f)%6;
  if(i%5===0)return {text:u.text,q:u.q,options:u.options,id:"case:"+k};
  if(i%5===1)return {q:ex,options:b<4?r.options:undefined,key:r.options[0],id:ex};
  if(i%5===2&&b<3)return {pic:dots[c]+" "+pics[j],q:i%2?"Write the colour.":"Write the name of this object.",key:i%2?colours[c]:objects[j],id};
  if(i%5===2&&b>=3&&b<5)return {q:"Which word means “"+u.words[i%4].mx+"”?",options:[u.words[i%4].en,...u.words.filter((_,j)=>j!==i%4).map(v=>v.en)],id};
  if(i%5===2&&b>=5){const [text,word,q,key]=transforms[(group+f*3)%transforms.length];return {text,q:word+" • "+q,min:1,id:text,pic:"",hint:key}}
  if(b>=5&&(i%5===3||i%5===4)){
   const [root,q,hint]=formation[(group*2+i%5-3+f*5)%formation.length];
   return {q:root+" • "+q,key:hint,id}
  }
  if(i%5===3){
   const v=u.words[i%4],letters=mix(v.en.split(""),f+i).join(" ");
   return {q:"Unscramble • "+letters+" ("+v.mx+")",key:v.en,id};
  }
  const dest=venues[j],alt=venues[(j+2)%10],third=venues[(j+5)%10];
  return b<2?{text:names[j]+" has a "+objects[j]+". "+a+" sees a "+objects[(j+1)%10]+" at the "+dest+".",q:"Where is the "+objects[(j+1)%10]+"?",options:[dest,alt,third],id}:
  {text:"Notice • "+(track>=8?school[j]:events[j])+"\nThe "+dest+" is being repaired. Collect tickets at the "+alt+" before going to the "+third+". Tickets will not be sold at the entrance.",q:["Where is the event now?","Where can you get tickets?","Which place is closed?"][(i+f)%3],options:[[third,dest,alt],[alt,dest,third],[dest,third,alt]][(i+f)%3],id};
 });
 if(!wm)reading.push(...writes);
 const speaking:Task[]=(b<3?["Tell me about yourself. What do you like doing?","Point to the "+obj+". Describe what you can see.","Tell a story about the pictures. Say what happened next.","Ask me two questions about my favourite things."]:b===3?["Tell me about your town and a place you enjoy.","With a partner, choose a park, museum or cinema for a day out. Ask why."]:b===7?["Explain your personal interest in "+topic+".","With a partner weigh the impact of "+topic+" on residents, businesses and visitors. Reach a decision.","Speak for two minutes on the limits of public spending. Respond to your partner’s objections."]:["What do you enjoy doing with friends? Why?","Compare the two activities. How might the people feel?","With a partner discuss time, cost and accessibility for "+topic+". Choose a priority.","How would your choice affect different generations? Respond to your partner."]).map((q,i)=>({q,id:q,oral:true,pic:b<3?pic:i===1?"🏊‍♀️ 🌊     🚴 🌳":""}));
 if(speaking.length!==sc)throw Error("speaking");
 const listening=Array.from({length:lc},(_,i)=>dialogue(track,f,i));
 const part=(name:string[],minutes:number,tasks:Task[])=>({name,minutes,tasks});
 return [part(["Listening","Escucha"],lm,listening),part(wm?["Reading & language","Lectura y lengua"]:["Reading & writing","Lectura y escritura"],rm,reading),...(wm?[part(["Writing","Escritura"],wm,writes)]:[]),part(["Speaking","Habla"],sm,speaking)];
}
