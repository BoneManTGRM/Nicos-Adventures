import {useEffect,useState} from "react";
import {band,clean,type T} from "./academyBank";
import {units,rules,ruleId,storyAudio} from "./islandBank";
import {Input} from "./AcademyPapers";
import type {Task} from "./academyExams";

const puzzles=[
`🚲|My bike has a bell. My brother's bike has a basket. I put my lunch in the basket.|Where is my lunch?|on my brother’s bike/on my bike/in the house
🐈|A cat is on my chair. I get another chair. Now the cat is on that one too!|What does the cat do?|It moves./It sleeps on the floor./It goes outside.
🧃|Dad has two cups. He puts juice in one and water in the other. I take the water.|What is left for Dad?|juice/water/milk
🐸|One frog is in the pond. Two more jump in. All the frogs are green.|How many frogs are in the pond now?|three/two/one
🎁|Eva has a long box. She opens it. There are six new pencils inside. One is gold.|What is gold?|a pencil/the box/a bag
🧢|I have two caps. The white cap is wet. I put on the dry black cap.|Which cap am I wearing?|black/white/both
🦋|A butterfly lands on my yellow shirt. My sister takes a photo. Then it flies away.|What flies away?|the butterfly/the shirt/the photo
🚪|I hear a knock. I open the door. It is my friend with a little brown puppy.|Who brings the puppy?|my friend/my teacher/my dad
🎵|I play my drum. My sister sings. My baby brother claps his hands.|Who sings?|my sister/my brother/I do
🍰|There is a cake on the table. I put four candles on it. My friend adds one more.|How many candles are there now?|five/four/three`,
`📦|I put my toy boat in a box marked BOOKS. When we moved, I looked in every box marked TOYS before I remembered.|Where should I look next?|in the books box/in the garden/in my pocket
🏊|We were going swimming when we saw a sign on the pool door. We went home with dry towels and played cards until the rain stopped.|What probably happened?|The pool was shut./They swam outside./They lost their towels.
🎈|All the balloons went up except one. When I looked down I saw our little dog sitting on its string.|Why did one balloon stay down?|The dog held it./It was too big./The wind stopped.
⏰|Our kitchen clock is ten minutes fast. It shows eight o’clock. The bus arrives at eight and we are already at the stop.|How long do we have to wait?|ten minutes/twenty minutes/no time
🥅|When the whistle blew, Max put down his book, picked up the flag and ran along the side of the pitch. He never kicked the ball.|What was Max probably doing?|helping the referee/playing in goal/selling tickets
🐚|I could hear the sea in the shell even after we got home. My brother tried an empty cup and heard a similar sound.|Which idea did the experiment challenge?|Only shells make that sound./Cups can hold water./The beach is far away.
🧤|We put two wet gloves outside. One was in the sun. By lunchtime only the glove under the tree was still wet.|Which glove dried first?|the one in the sun/the one under the tree/neither
📷|A picture of our picnic shows a plate floating in the air. Dad took the picture just as a strong wind lifted the paper plates.|Why does the plate look strange?|It was caught in the wind./It was made of glass./It was tied to a tree.
☂️|A man came in with a wet umbrella. Five minutes later a girl came in wearing a dry sun hat and sunglasses. She had walked from next door.|What may have changed?|the weather/the address/the girl’s age
🛎️|Every time the front door opened a bell rang. When we heard it twice, two customers were leaving together and another was coming in.|What did the bell count?|door openings/customers/items sold`,
`🎟️|Keep your ticket until you leave the exhibition. It is valid for a second visit this afternoon, but only if stamped before you first go out.|What must returning visitors do?|get a stamp before leaving/buy another ticket/return tomorrow
🚌|From Monday, route 8 will stop outside the library instead of the bank. The bank stop will still serve routes 2 and 5.|What is changing?|one route’s stop/the bank’s hours/all bus routes
🎹|Practice rooms may be booked in advance. After ten minutes, an empty room will be offered to anyone waiting, even if it was reserved.|What can a late musician lose?|the use of the room/a musical instrument/a membership card
🥪|Packed lunches are available for tomorrow’s trip. Anyone with a meal pass must still order by noon today. Only the payment is automatic.|What should pass holders do?|order today/pay twice/bring a receipt tomorrow
📚|The return box is open during building work. Ignore the reminder email if you used the box this week, as staff cannot empty it until Friday.|Why might a reminder be wrong?|Returns have not been processed./The books are free./The box was removed.
🛶|The river race will go ahead in light rain. If the water rises above the marker, the race will move to the lake at the same time.|What determines the venue?|water level/number of teams/start time
🎨|The fee covers materials and the first firing of your pot. A second firing after glazing costs extra, but visitors are welcome to leave their pots unglazed.|Which service is optional and costs more?|a second firing/the clay/the first firing
🏫|The science club has moved its Friday meeting to Thursday for this week only. Anyone unable to attend can collect the notes on Monday.|When is the meeting next week?|Friday/Thursday/Monday
🏃|One entry per team is enough. The captain should list all runners, including substitutes. Changes are accepted until registration closes.|Who should submit the form?|the captain/every runner/only substitutes
🎤|The hall seats one hundred. To reserve a space for a guest, enter their name when you book. An empty seat beside yours cannot be guaranteed on arrival.|What should someone bringing a friend do?|include their name in advance/arrive without booking/book the entire hall`,
`🎭|The critic admired the play’s insistence that no single voice could tell the whole story. It seemed a pity, she added, that the programme disclosed precisely whose version the audience ought to trust.|What tension does the critic identify?|The programme undermines the play’s ambiguity./The actors cannot be heard./The plot has no narrator.
🗞️|The paper corrected an error on page nine. Its original accusation had occupied most of the front page. Accuracy had finally prevailed, though readers could be forgiven for missing the occasion.|What is the writer questioning?|the prominence given to the correction/the existence of a correction/the accuracy of the revised statement
🌳|A woodland path was widened to accommodate the crowds attracted by its reputation for solitude. The new signs continue to assure walkers that they are unlikely to meet another soul.|What is the source of the irony?|Popularity has altered the advertised experience./The signs are too narrow./The path remains undiscovered.
🧪|The trial’s disappointing result prompted the team to redefine success in terms of an incidental benefit. The benefit was genuine. Whether it answered the original question was another matter.|What reservation is expressed?|The criterion shifted after the result./The data was fabricated./There was no benefit.
🎼|The conductor was praised for restoring the composer’s intentions. In a private letter the composer had expressed delight at hearing a radically different interpretation. The conductor omitted this letter from his notes.|What does the letter complicate?|the claim to a uniquely faithful reading/the identity of the composer/the date of the concert
🚉|A station once deemed too quiet to warrant an evening service became even quieter when the last train was brought forward. The resulting figures were cited in support of a further reduction.|What pattern is described?|A decision helps produce its own justification./Demand increases with each cut./Passengers prefer earlier trains.
🏛️|The building was preserved down to the last brass fitting. The inexpensive workshops that had given it its character were replaced by an exhibition about the importance of inexpensive workshops.|What has been lost?|the activity the exhibition celebrates/the original fittings/the building itself
📊|The panel agreed that the estimate was uncertain. When the report appeared, the range had been replaced by its midpoint, printed to two decimal places. The disagreement had acquired a surprisingly exact appearance.|What does the presentation risk implying?|greater precision than the evidence permits/a lack of numerical evidence/a wider range of opinions
🖼️|Visitors were invited to interpret the installation freely. A recording played every four minutes to correct what the artist described as several persistent misunderstandings.|What does the recording reveal?|limits to the promised freedom/a complete absence of interpretation/a technical fault
🗺️|The map was remarkably detailed wherever the surveyor had travelled. Elsewhere an elegant sea monster occupied the space. It was the monster, rather than the coastlines, that made later editions so valuable.|What reversal occurred?|A sign of missing knowledge became desirable./The coastline disappeared./The map lost its artistic features.`
].map(row=>row.split("\n").map(line=>line.split("|")));
export type Sprint={end:number;answers:string[];help:boolean;finished?:boolean;late?:boolean};
export type Races=Record<number,Sprint>;
export function sprint(track:number,f:number){
 const b=band(track),p=units[b],k=(f*5+track)%p.length,r=rules[b][ruleId(b,k)],v=p[k].words[(f+2)%4],a=storyAudio(b,p.length-9+(f+track)%9)!;
 const [icon,text,q,opts]=puzzles[b===0?0:b<3?1:b<5?2:3][f],u=p[(k+3)%p.length];
 const tasks:Task[]=[{text,q,options:opts.split("/"),id:"story"},{...a,id:"audio"},{id:"grammar",q:r.examples[f%2],options:r.options},{lines:[v.en],q:"Write the word you hear.",key:v.en,id:"dictation"},{id:"finish",q:u.q,text:u.text,options:u.options}];
 return {tasks,icon}
}
export default function QuickEnglish({track,t,records,save}:{track:number;t:T;records:Races;save:(x:Races)=>void}){
 const [f,pick]=useState(0),[now,tick]=useState(Date.now),[value,edit]=useState("");
 const {tasks,icon}=sprint(track,f),run=records[f],index=run?.answers.length||0,left=Math.max(0,Math.ceil(((run?.end||0)-now)/1000));
 const closed=run&&(run.finished||(run.end>0&&left===0)),item=tasks[index];
 useEffect(()=>{if(!run?.end||closed)return;const timer=setInterval(()=>tick(Date.now()),500);return ()=>clearInterval(timer)},[run?.end,closed]);
 const key=(a:Task)=>a.key||a.options![0],correct=(a:Task,j:number)=>clean(run?.answers[j]||"")===clean(key(a));
 return <section className="ai">
 <h4>{icon} {t("Five-question challenge","Reto de cinco preguntas")} · {f+1}/10</h4>
 <div className="ac-row">{puzzles[0].map((_,i)=><button key={i} aria-pressed={i===f} onClick={()=>{pick(i);edit("");tick(Date.now())}}>{i+1}{records[i]?.finished?" ✓":records[i]?" ◷":""}</button>)}</div>
 {!run?<><small>{t("One new case and four review tasks. Optional five-minute clock keeps running when you leave. Each submitted answer is final for this round.","Un caso nuevo y cuatro repasos. El reloj opcional de cinco minutos sigue al salir. Cada respuesta enviada es definitiva para esta ronda.")}</small>
 {[0,5].map(n=><button key={n} onClick={()=>{tick(Date.now());save({...records,[f]:{end:n?Date.now()+300000:0,answers:[],help:false}})}}>{n?t("Start 5 minutes","Iniciar 5 minutos"):t("Play without a timer","Jugar sin reloj")}</button>)}</>:closed?<><h4>{tasks.filter(correct).length}/5 · {run.help?t("With script","Con guion"):run.end&&!run.finished?t("Time up","Tiempo agotado"):t("Review","Repaso")}</h4>
 {tasks.map((a,j)=><details key={j}><summary>{correct(a,j)?"✓":"↻"} {a.q}</summary><p>{a.text||a.lines?.join(" ")}</p><p>{run.answers[j]||"—"} → {key(a)}</p></details>)}
 <button onClick={()=>{const copy={...records};delete copy[f];save(copy);edit("")}}>{t("Practise again · Replace this score","Repetir y sustituir este resultado")}</button></>:<>
 <b>{index+1}/5 {run.end?" · "+Math.floor(left/60)+":"+String(left%60).padStart(2,"0"):""}</b>
 <Input key={f+"-"+index} task={item} t={t} timed={!!run.end} value={value} save={edit} seed={f*17+index} help={()=>save({...records,[f]:{...run,help:true}})}/>
 <button className="ac-main" disabled={!value.trim()} onClick={()=>{if(run.end&&Date.now()>=run.end){tick(Date.now());return}save({...records,[f]:{...run,answers:[...run.answers,value],finished:index===4}});edit("")}}>{t("Submit answer","Enviar respuesta")} →</button></>}
 </section>
}
