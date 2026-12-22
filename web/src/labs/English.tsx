import EnglishPath from "./EnglishPath";
import { useCallback, useEffect, useRef, useState } from "react";
import { acquireNarration } from "../nico/speechCoordinator";
import {cards,topics,choices,firstNew,trips,matches} from "./wordTrips";
import {useRecording} from "./tripAudio";
import "./wordTrips.css";
import { cards as base, playRange } from "./english/lexicon";
import wordTrack from "./english/nl-voice-words.mp3";
import storyCues from "./narration/timing.json";
import "./english.css";

const photos=import.meta.glob<string>("../assets/atlas/nl-story-*.webp",{eager:true,query:"?url",import:"default"});
const art=import.meta.glob<string>("../assets/atlas/nl-nico-*.webp",{eager:true,query:"?url",import:"default"});
const tracks=import.meta.glob<string>("./narration/nl-voice-en-*.mp3",{eager:true,query:"?url",import:"default"});
const starts:Record<string,number[]>=storyCues;
const modes=[["Words","Palabras"],["Listen","Escucha"],["Speak","Habla"]];
type Mode="word"|"sentence";
type Feedback="easy"|"again";

function tripIcon(i:number){return i<firstNew/4?"":trips[i-firstNew/4].icon+" "}

function Speaker(){
  return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
    <path d="M1 8h5l7-6v20l-7-6H1Z"/>
    <path d="M16 8q4 4 0 8m3-12q8 8 0 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>;
}

function useClips(index:number,slow:boolean,example:number){
  const phrase=useRef<HTMLAudioElement>(null);
  const word=useRef<HTMLAudioElement>(null);
  const [active,setActive]=useState<Mode|null>(null);
  const [failed,setFailed]=useState(false);
  const playing=useRef<HTMLAudioElement|null>(null);
  const release=useRef<null|(()=>void)>(null);
  const tick=useRef(0),session=useRef(0);
  const name="en-"+(Math.floor(index/4)+1)+".mp3";
  const newWord=index>=firstNew,newLine=newWord||example===1;
  const isolated=useRecording(newWord?cards[index].word:"");
  const recording=useRecording(newLine?cards[index].examples[example][0]:"");
  const wordSrc=newWord?isolated.src:wordTrack;
  const src=newLine?recording.src:tracks["./narration/nl-voice-"+name];

  const stop=useCallback(()=>{
    session.current++;
    cancelAnimationFrame(tick.current);
    const el=playing.current;
    if(el){
      el.onloadedmetadata=null;el.onended=null;el.onerror=null;
      el.pause();
    }
    playing.current=null;
    release.current?.();release.current=null;
    setActive(null);
  },[]);
  useEffect(()=>{
    const hide=()=>{if(document.hidden)stop();};
    document.addEventListener("visibilitychange",hide);
    return ()=>{stop();document.removeEventListener("visibilitychange",hide);};
  },[stop]);
  useEffect(()=>{
    if(playing.current)playing.current.playbackRate=slow ? .8 : 1;
  },[slow]);

  function play(kind:Mode){
    stop();
    if(active===kind)return;
    const sound=kind==="word"?word.current:phrase.current;
    if(!sound)return;
    const line=index%4;
    const [from,to]=kind==="word"
      ?(newWord?[0,Infinity]:playRange(base[index].word))
      :(newLine?[0,Infinity]:[starts[name][line],starts[name][line+1]??Infinity]);
    const token=++session.current;
    release.current=acquireNarration(stop);
    playing.current=sound;
    setActive(kind);setFailed(false);
    const fail=()=>{if(token===session.current){stop();setFailed(true);}};
    const seek=()=>{
      if(session.current!==token)return;
      sound.currentTime=from;
      sound.preservesPitch=true;
      sound.playbackRate=slow ? .8 : 1;
      sound.onloadedmetadata=null;
    };
    const follow=()=>{
      if(session.current!==token)return;
      if(sound.ended||sound.currentTime>=to){stop();return;}
      tick.current=requestAnimationFrame(follow);
    };
    sound.onended=stop;sound.onerror=fail;
    // iOS needs play() directly in the user gesture, even when metadata is deferred.
    if(sound.error)sound.load();
    if(sound.readyState>=1)seek();
    else sound.onloadedmetadata=seek;
    sound.play().then(follow).catch(fail);
  }
  return {active,play,stop,failed:failed||isolated.error||recording.error,isolated,recording,word,phrase,src,wordSrc,clearError:()=>setFailed(false)};
}

export default function English({es}:{es:boolean}){
  const lang=+es,t=(en:string,mx:string)=>es?mx:en;
  const [mode,setMode]=useState(0),[index,setIndex]=useState(0);
  const [slow,setSlow]=useState(false),[text,setText]=useState(false);
  const [answers,setAnswers]=useState<Record<number,string>>({});
  const [practice,setPractice]=useState<Record<number,Feedback>>({});
  const [showReview,setShowReview]=useState(false);
  const [heard,setHeard]=useState(false);
  const [example,setExample]=useState(0),[query,search]=useState("");
  const voice=useClips(index,slow,example);
  const modesRef=useRef<HTMLElement>(null);
  const speaker=useRef<HTMLDivElement>(null);
  const story=Math.floor(index/4),line=index%4,card=cards[index];
  const trip=trips[story-firstNew/4];
  const [sentence,translation]=card.examples[example];
  const slot=sentence.search(new RegExp("\\b"+card.word+"\\b","i"));
  const answered=index in answers;
  const right=answers[index]===card.word;
  const total=Object.keys(answers).length;
  const correct=cards.filter((c,i)=>answers[i]===c.word).length;
  const practiced=Object.keys(practice).length;
  const review=cards.map((_,i)=>i).filter(i=>practice[i]==="again" || (i in answers&&answers[i]!==cards[i].word));
  const listen=mode===1,speak=mode===2;
  const showLine=!listen||text||answered||voice.failed;
  const phrase=<span lang="en">{sentence.slice(0,slot)}<mark>{sentence.slice(slot,slot+card.word.length)}</mark>{sentence.slice(slot+card.word.length)}</span>;
  const next=()=>choose((index+1)%cards.length);
  function choose(n:number,target=mode){
    voice.stop();voice.clearError();setIndex(n);setMode(target);setExample(n!==index?0:example);search("");setHeard(false);setText(false);setShowReview(false);
    if(speaker.current && speaker.current.getBoundingClientRect().bottom<100){
      speaker.current.scrollIntoView({block:"start"});
    }
  }
  function status(i:number){
    if(mode===2)return practice[i]==="easy"?"✓":practice[i]==="again"?"↻":"";
    return i in answers?(cards[i].word===answers[i]?"✓":"↻"):"";
  }
  function player(kind:Mode,label:string){
    const active=voice.active===kind;
    const clip=kind==="word"?voice.isolated:voice.recording;
    if(clip.error)return <button type="button" onClick={clip.retry}>↻ {label}</button>;
    if(!(kind==="word"?voice.wordSrc:voice.src))return <button type="button" disabled>{label}…</button>;
    return <button type="button" data-el-play={kind} aria-pressed={active} onClick={()=>{
      if(kind==="sentence")setHeard(true);
      voice.play(kind);
    }}>{active?<><span aria-hidden="true">■</span> {t("Stop","Detener")}</>:<><Speaker/>{label}</>}</button>;
  }

  return <div className="nl-english">
    <audio ref={voice.word} src={voice.wordSrc||undefined} preload="metadata"/>
    <audio ref={voice.phrase} key={voice.src} src={voice.src||undefined} preload="metadata"/>
    <button type="button" className="trip-jump" onClick={()=>{
      choose(index,0);modesRef.current?.scrollIntoView({block:"start"});
    }}>📚 {t("Words","Palabras")} · {topics.length} {t("topics","temas")} ↓</button>
    <EnglishPath es={es}/>
    <nav ref={modesRef} className="eng-modes" aria-label={t("Activities","Actividades")}>
      {modes.map((pair,i)=><button type="button" key={i} data-el-mode={i} aria-pressed={i===mode} onClick={()=>choose(index,i)}>{pair[lang]}</button>)}
    </nav>
    <div className="trip-stats">
      <b>{topics.length} {t("topics","temas")} · {cards.length} {t("words","palabras")} · {cards.length*2} {t("sentences","frases")}</b>
      <button type="button" onClick={()=>choose(((story+1)%topics.length)*4)}>{t("Next topic","Otro tema")} →</button>
    </div>
    <div className="eng-board">
      <section>
        <div className="eng-scene">
          <img src={trip?art["../assets/atlas/nl-nico-"+trip.img+".webp"]:photos["../assets/atlas/nl-story-"+(story+1)+".webp"]} alt="" width="640" height="360"/>
          <label>{t("Topic","Tema")} <select data-el-topic value={story} onChange={e=>choose(Number(e.target.value)*4)}>
            {topics.map(([en,mx],i)=><option key={en} value={i}>{i+1}. {tripIcon(i)}{t(en,mx)}</option>)}
          </select></label>
        </div>
        <div className="eng-switch" ref={speaker}>
          <button type="button" aria-label={t("Previous word","Palabra anterior")} data-el-prev onClick={()=>choose((index+cards.length-1)%cards.length)}>‹</button>
          <div aria-live="polite">
            {listen&&!answered?<><strong>{t("Listen closely","Escucha bien")}</strong><small>{index+1} / {cards.length}</small></>:
              <><strong lang="en">{card.word}</strong><small lang="es-MX">{card.mx}</small></>}
          </div>
          <button type="button" aria-label={t("Next word","Siguiente palabra")} data-el-next onClick={next}>›</button>
        </div>
        <div className="eng-player">
          {(!listen||answered)&&player("word",t("Word","Palabra"))}
          {player("sentence",t("Sentence","Frase"))}
          <button type="button" data-el-slow aria-pressed={slow} onClick={()=>setSlow(!slow)}>{slow?"✓ ":""}{t("Slow","Lento")}</button>
        </div>
        {voice.failed&&<p className="eng-tip" role="status">{t("No sound? Read the sentence with a partner or tap to try again.","¿No hay sonido? Lee con alguien o vuelve a tocar para intentarlo.")}</p>}
        <div className="eng-phrase">
          {showLine&&<p>{listen&&!answered?<span lang="en">{sentence}</span>:phrase}</p>}
          {(!listen||answered)&&text&&<p lang="es-MX">{translation}</p>}
          <button type="button" className="trip-change" onClick={()=>{voice.stop();voice.clearError();setHeard(false);setExample(1-example)}}>
            {t("Example","Ejemplo")} {example+1}/2 · {t("Switch","Cambiar")} ⇄
          </button>
          <button type="button" data-el-text aria-pressed={text} onClick={()=>setText(!text)}>
            {listen&&!answered?(text?t("Hide sentence","Ocultar frase"):t("Read instead","Leer la frase")):(text?t("Hide Spanish","Ocultar español"):t("+ Spanish","+ Español"))}
          </button>
        </div>
      </section>
      <aside>
        {listen?<div className="eng-check">
          <h3>{example?t("Which word did you hear?","¿Qué palabra escuchaste?"):card.prompt[lang]}</h3>
          {!answered&&!heard&&!showLine&&<p>{t("Play the sentence before choosing.","Escucha la frase antes de elegir.")}</p>}
          {choices(index).map((word,i)=><button type="button" key={word} lang="en" data-el-answer={i}
            disabled={answered||(!heard&&!showLine)} data-grade={!answered?"":word===card.word?"yes":answers[index]===word?"no":""}
            onClick={()=>{setAnswers(old=>({...old,[index]:word}));setText(false);}}>
            {answered?(word===card.word?"✓ ":word===answers[index]?"× ":""):""}{word}
          </button>)}
          {answered&&<p role="status">{right?t("Yes!","¡Sí!"):t("Listen again for ","Escucha otra vez y busca “")+card.word+(es?"”.":".")}</p>}
          {answered&&!right&&<button type="button" data-el-retry onClick={()=>{
            const remaining={...answers};delete remaining[index];setAnswers(remaining);choose(index);
          }}>{t("Try this one again","Intentar de nuevo")} ↻</button>}
          {answered&&total<cards.length&&<button type="button" className="eng-go" data-el-unanswered onClick={()=>{
            for(let j=1;j<=cards.length;j++){
              const i=(index+j)%cards.length;
              if(!(i in answers)){choose(i);return;}
            }
          }}>{t("Next question","Siguiente pregunta")} →</button>}
        </div>:speak?<div className="eng-check">
          <h3>{t("Say it back","Repite en voz alta")}</h3>
          <p>{t("Listen to the word. Say it slowly, then try the whole sentence with a partner.","Escucha la palabra. Dila despacio y luego repite la frase con alguien.")}</p>
          <p className="eng-tip">{card.tip[lang]}</p>
          <small>{t("Your own check. No microphone or voice score.","Autoevaluación sin micrófono ni calificación de tu voz.")}</small>
          <div className="eng-row">
            <button type="button" data-el-again aria-pressed={practice[index]==="again"} onClick={()=>setPractice(old=>({...old,[index]:"again"}))}>{t("Practice more","Practicar más")}</button>
            <button type="button" data-el-easy aria-pressed={practice[index]==="easy"} onClick={()=>setPractice(old=>({...old,[index]:"easy"}))}>{t("I said it","Ya lo dije")}</button>
          </div>
          {practice[index]&&<button type="button" className="eng-go" onClick={next}>{t("Next word","Otra palabra")} →</button>}
        </div>:<div className="eng-check">
          <h3>{t("Four words to explore","Cuatro palabras")}</h3>
          <div className="eng-grid">
            {cards.slice(4*story,4*story+4).map((c,i)=><button type="button" key={c.word} aria-pressed={i===line}
              data-el-card={i} onClick={()=>choose(story*4+i)}>
              <b lang="en">{c.word}</b><span lang="es-MX">{c.mx}</span>
            </button>)}
          </div>
          <div className="eng-row">
            <button type="button" className="eng-go" onClick={()=>choose(index,1)}>{t("Try listening","Escuchar")} →</button>
            <button type="button" className="eng-go" onClick={()=>choose(index,2)}>{t("Say it","Repetir")} →</button>
          </div>
        </div>}
        <div className="eng-progress">
          <div>{t("Listening","Escucha")} <small>{total?t("Correct","Aciertos")+" · "+correct+"/"+total:t("0 of ","0 de ")+cards.length}</small></div>
          <progress aria-label={t("Questions answered","Preguntas contestadas")} value={total} max={cards.length}/>
          <div>{t("Speaking","Pronunciación")} <small>{practiced}/{cards.length} {t("practiced","practicadas")}</small></div>
          <progress aria-label={t("Words practiced","Palabras practicadas")} value={practiced} max={cards.length}/>
          <div className="eng-row">
            <button type="button" data-el-review aria-expanded={showReview} onClick={()=>setShowReview(!showReview)}>{t("All cards","Tarjetas")}</button>
            {(total>0||practiced>0)&&<button type="button" data-el-clear onClick={()=>{setAnswers({});setPractice({});choose(0,0);}}>{t("Start over","Reiniciar")}</button>}
          </div>
          {showReview&&<>
            <p>{review.length?t("Practice again","Practicar otra vez")+" · "+review.map(i=>cards[i].word).join(", "):t("Choose a word.","Elige una palabra.")}</p>
            <input className="trip-search" type="search" aria-label={t("Search cards","Buscar tarjetas")} placeholder={t("Word or topic · English or Spanish","Palabra o tema · español o inglés")} value={query} onChange={e=>search(e.target.value)}/>
            {!cards.some((_,i)=>matches(i,query))&&<p role="status">{t("Try a different word.","Prueba otra palabra.")}</p>}
            <div className="eng-grid">{cards.map((c,i)=>matches(i,query)&&<button type="button" key={c.word} lang="en" aria-pressed={index===i} onClick={()=>choose(i)}>{status(i)} {c.word}</button>)}</div>
          </>}
        </div>
      </aside>
    </div>
  </div>;
}

