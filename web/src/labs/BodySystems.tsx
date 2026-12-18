import {useId,useState} from "react";

type Words=readonly [string,string];
type Organ="heart"|"lungs"|"stomach"|"gut"|"liver"|"kidneys"|"brain";
type Stop={label:Words;fact:Words;organ?:Organ};
type Journey={name:Words;icon:string;stops:readonly Stop[]};

const journeys:Record<string,Journey>={
 breathing:{name:["Breathing","Respiración"],icon:"M12 3v8m0 0-3 3m3-3 3 3M8 5C5 6 2 12 2 17c0 2 2 3 4 2l4-2V7M16 5c3 1 6 7 6 12 0 2-2 3-4 2l-4-2V7",stops:[
  {label:["Air in","Entra el aire"],fact:["Air enters through your nose or mouth and travels down your windpipe.","El aire entra por la nariz o la boca y baja por la tráquea."],organ:"lungs"},
  {label:["Branching airways","Vías respiratorias"],fact:["The windpipe splits into two main airways. Smaller branches carry air deeper into each lung.","La tráquea se divide en dos vías principales. Ramas más pequeñas llevan el aire al interior de cada pulmón."],organ:"lungs"},
  {label:["Air sacs","Sacos de aire"],fact:["In tiny sacs called alveoli, oxygen moves into the blood and carbon dioxide moves out of it.","En unos sacos diminutos llamados alvéolos, el oxígeno pasa a la sangre y el dióxido de carbono sale de ella."],organ:"lungs"},
  {label:["Air out","Sale el aire"],fact:["When you breathe out, air carrying carbon dioxide leaves your body.","Al exhalar, expulsas aire que contiene dióxido de carbono."]},
 ]},
 circulation:{name:["Blood flow","Circulación"],icon:"M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13ZM3 11h5l2-3 3 6 2-3h6",stops:[
  {label:["Right side of the heart","Lado derecho del corazón"],fact:["Blood returning from your body enters the right side of your heart. The heart pumps it toward your lungs.","La sangre que regresa del cuerpo llega al lado derecho del corazón. De ahí, el corazón la bombea a los pulmones."],organ:"heart"},
  {label:["Lungs","Pulmones"],fact:["Blood picks up oxygen and releases carbon dioxide as it passes through the lungs.","Al pasar por los pulmones, la sangre recoge oxígeno y libera dióxido de carbono."],organ:"lungs"},
  {label:["Left side of the heart","Lado izquierdo del corazón"],fact:["Blood returns to the left side of the heart, which pumps it out to the body.","La sangre regresa al lado izquierdo del corazón, que la bombea al resto del cuerpo."],organ:"heart"},
  {label:["Body tissues","Tejidos del cuerpo"],fact:["Blood delivers oxygen to tissues and carries carbon dioxide back toward the heart. Then the loop repeats.","La sangre lleva oxígeno a los tejidos y recoge dióxido de carbono. Luego regresa al corazón y el ciclo se repite."]},
 ]},
 digestion:{name:["Digestion","Digestión"],icon:"M9 3v7a3 3 0 0 0 3 3h2c2 0 2-4 4-4 3 0 4 3 4 5 0 5-4 7-9 7H6c-3 0-4-4-2-6l3-3V3",stops:[
  {label:["Mouth","Boca"],fact:["Your teeth break food into smaller pieces. Saliva moistens it and begins breaking down starch.","Los dientes parten la comida. La saliva la humedece y empieza a descomponer el almidón."]},
  {label:["Stomach","Estómago"],fact:["Muscles mix food with acid and enzymes, turning it into a thick liquid.","Los músculos mezclan la comida con ácido y enzimas hasta formar un líquido espeso."],organ:"stomach"},
  {label:["Small intestine","Intestino delgado"],fact:["Most nutrients are absorbed here after food is broken down further. Bile made by the liver helps with fats.","Aquí se absorbe la mayoría de los nutrientes. La bilis, producida por el hígado, ayuda a digerir las grasas."],organ:"gut"},
  {label:["Large intestine","Intestino grueso"],fact:["More water is absorbed, and what remains is formed into stool.","Aquí se absorbe más agua y lo que queda se convierte en heces."],organ:"gut"},
 ]},
 urinary:{name:["Kidneys and urine","Riñones y orina"],icon:"M9 3C4 1 2 6 2 10s3 7 6 6c2-1 1-4 0-5l2-4c1-2 0-3-1-4Zm6 0c5-2 7 3 7 7s-3 7-6 6c-2-1-1-4 0-5l-2-4c-1-2 0-3 1-4ZM9 12l2 8m4-8-2 8",stops:[
  {label:["Blood arrives","Llega la sangre"],fact:["Blood brings dissolved substances, including waste, to the kidneys.","La sangre lleva sustancias disueltas, entre ellas desechos, a los riñones."],organ:"kidneys"},
  {label:["Kidneys sort","Los riñones separan"],fact:["Tiny filters start the process. The kidneys return much of the water and useful substances to the blood and make urine from what remains.","Unos filtros diminutos inician el proceso. Los riñones devuelven a la sangre gran parte del agua y las sustancias útiles. Con lo que queda forman orina."],organ:"kidneys"},
  {label:["Urine travels","La orina viaja"],fact:["Two tubes called ureters carry urine from the kidneys down to the bladder.","Dos conductos llamados uréteres llevan la orina de los riñones a la vejiga."],organ:"kidneys"},
  {label:["Bladder stores","La vejiga almacena"],fact:["The bladder holds urine until you go to the bathroom. It is not shown in this simplified model.","La vejiga guarda la orina hasta que vas al baño. No aparece en este modelo simplificado."]},
 ]},
 nervous:{name:["Nerve signals","Señales nerviosas"],icon:"M12 21V7a4 4 0 0 1 7-2 4 4 0 0 1 2 7 4 4 0 0 1-4 7h-2m-3-12a4 4 0 0 0-7-2 4 4 0 0 0-2 7 4 4 0 0 0 4 7h2m-4-7h3m8 0h3",stops:[
  {label:["Sense","Detecta"],fact:["Receptors in your skin detect pressure, temperature, and other changes.","Los receptores de la piel detectan presión, temperatura y otros cambios."]},
  {label:["Send","Envía"],fact:["Sensory nerves carry signals toward the spinal cord and brain.","Los nervios sensoriales llevan señales hacia la médula espinal y el cerebro."],organ:"brain"},
  {label:["Process","Procesa"],fact:["Your brain uses many signals to build a picture of what is happening. Some quick reflexes are coordinated by the spinal cord.","El cerebro reúne muchas señales para entender lo que ocurre. La médula espinal coordina algunos reflejos rápidos."],organ:"brain"},
  {label:["Respond","Responde"],fact:["Motor nerves can deliver signals to muscles so they contract and move you.","Los nervios motores pueden enviar señales a los músculos para que se contraigan y te muevas."]},
 ]},
};

export function BodySystems({es,onOrgan}:{es:boolean;onOrgan:(part:Organ)=>void}){
 const id=useId(),lang=es?1:0;
 const t=(en:string,mx:string)=>es?mx:en;
 const [route,setRoute]=useState("breathing"),[index,setIndex]=useState(0);
 const journey=journeys[route],stop=journey.stops[index];
 return <section className="nb-systems" aria-labelledby={id} data-body-systems>
  <h3 id={id}>{t("How your body works","Cómo funciona tu cuerpo")}</h3>
  <p>{t("Follow a path one step at a time. When a part is in the 3D atlas, you can jump straight to it.","Sigue una ruta paso a paso. Si una parte aparece en el atlas 3D, puedes ir directo a ella.")}</p>
  <div className="nb-system-choices" role="group" aria-label={t("Choose a system","Elige un sistema")}>
   {Object.entries(journeys).map(([key,value])=><button key={key} type="button" aria-pressed={route===key} data-body-path={key} onClick={()=>{setRoute(key);setIndex(0);}}>
     <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={value.icon}/></svg>
     {value.name[lang]}
   </button>)}
  </div>
  <ol className="nb-system-route" aria-label={t("Steps in this path","Pasos de esta ruta")}>
   {journey.stops.map((part,i)=><li key={i}><button type="button" aria-current={i===index?"step":undefined} onClick={()=>setIndex(i)}>
    <span aria-hidden="true">{i+1}</span><span>{part.label[lang]}</span>
   </button></li>)}
  </ol>
  <div className="nb-system-explanation" aria-live="polite">
    <h4>{stop.label[lang]}</h4><p>{stop.fact[lang]}</p>
  </div>
  {stop.organ&&<button type="button" className="nb-system-jump" data-body-path-organ={stop.organ} onClick={()=>onOrgan(stop.organ!)}>
    {t("Find it in the 3D atlas","Ver en el atlas 3D")}
  </button>}
 </section>;
}
