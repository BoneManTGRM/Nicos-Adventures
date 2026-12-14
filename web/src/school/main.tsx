import {Component,StrictMode,useEffect,useState,type ReactNode} from "react";
import {createRoot} from "react-dom/client";
import {language,memory,params,tFor,validCode,workshop} from "./common";
import {Student,type Membership} from "./Student";
import {Builder,Directory} from "./Teacher";
import {Live} from "./Live";
import {Reports} from "./Reports";
import {updateLesson} from "./LessonPicker";
import {validPlan} from "./model";
import "../labs/labs.css";
import "./school.css";

class Boundary extends Component<{children:ReactNode;es:boolean},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<div className="sch-card" role="alert">
  <p>{this.props.es?"Conéctate a internet para abrir este taller por primera vez.":"Connect to the internet to load this workshop for the first time."}</p>
  <button className="sch-btn" onClick={()=>location.reload()}>{this.props.es?"Volver a cargar":"Reload"}</button>
 </div>:this.props.children;}
}
function School(){
 const [es,setEs]=useState((params.get("lang")||navigator.language).startsWith("es"));
 const t=tFor(es), lang=language(es);
 const resume=memory("resume");
 const code=params.get("board");
 const invite=Boolean(params.get("join")?.trim());
 const [room,setRoom]=useState<Membership>();
 const student=invite||!!room||params.has("do");
 function enter(room:Membership){setRoom(room);window.scrollTo(0,0);}
 const lab=params.get("do")||params.get("teach")||"";
 const w=workshop(lab);
 const [lesson,setLesson]=useState(Number(params.get("lesson")??1));
 function pick(n:number){updateLesson(n);setLesson(n);}
 const plan={lab:w.id,lesson,es,level:Number(params.get("level")??1),count:Number(params.get("count")??3),seed:Number(params.get("seed")??42)};
 useEffect(()=>{
   document.documentElement.lang=lang;
   document.title=(lab?w.title[+es]+" · ":"")+t("Nico’s Classroom","Aula de Nico")+" · Nico’s World";
   const url=new URL(location.href);url.searchParams.set("lang",lang);history.replaceState(null,"",url);
 },[es,lang,lab,w]);
 const home="/school/?lang="+lang;
 return <>
  <header className="sch-header"><div>
   <a className="sch-brand" href={home}><img width="48" height="48" src="/orbit.svg" alt=""/>{es?<>Aula de <em>Nico</em></>:<>Nico’s <em>Classroom</em></>}</a>
   <nav>
    <button data-lang onClick={()=>setEs(v=>!v)} aria-label={es?"Switch to English":"Cambiar a español"}>{es?"EN":"ES"}</button></nav>
  </div></header>
  <main className="sch-main">
   <nav className="sch-nav" aria-label={t("Explore","Explorar")}>
    <a href={"/?play=nico-labs&lang="+lang}>‹ Nico Labs</a>
    {(student||lab||params.has("reports")||code)&&<a href={home+"#lessons"}>{t("All lessons","Lecciones")} →</a>}
    {!student&&validCode(resume)&&resume!==code&&<a className="sch-active" href={"/school/?board="+resume+"&lang="+lang}>{t("Resume room","Volver a la sala")} ●</a>}
    {!student&&!params.has("reports")&&<a href={"/school/?reports&lang="+lang}>{t("Weekly reports","Informes semanales")} ↗</a>}
   </nav>
   <Boundary es={es}>
    {room?<Student {...room} es={es}/>:invite?<Directory es={es} invite onJoin={enter}/>:lab&&w.id!==lab||lab&&!validPlan(plan)?
     <a href={home} className="sch-btn">{t("Check this link. Choose another lesson.","Revisa el enlace. Elige otra clase.")}</a>:
     params.has("do")?<Student key={lesson} plan={plan} es={es} onLesson={pick}/>:code?<Live code={code} es={es}/>:params.has("reports")?<Reports es={es}/>:
     params.has("teach")?<Builder w={w} es={es} lesson={lesson} onLesson={pick}/>:<Directory es={es} onJoin={enter}/>}
   </Boundary>
  </main>
 </>;
}
createRoot(document.getElementById("school")!).render(<StrictMode><School/></StrictMode>);

if(import.meta.env.PROD&&"serviceWorker" in navigator){
 window.addEventListener("load",()=>{
   navigator.serviceWorker.register("/school/sw.js?v="+encodeURIComponent(new URL(import.meta.url).pathname),{scope:"/school/"}).then(async()=>{
     // Let an installing worker capture only the files used by this tab.
     const active=await navigator.serviceWorker.ready;
     if(active.scope===location.origin+"/school/")active.active?.postMessage(performance.getEntriesByType("resource").map(r=>r.name));
   }).catch(()=>{ /* Optional offline storage. */ });
 });
}
