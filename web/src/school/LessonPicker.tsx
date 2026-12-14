import {titlesFor, type LessonRef} from "./course";
import "./picker.css";
type Picker=LessonRef & {es:boolean;onChange:(id:number)=>void};
export function LessonPicker({lab,lesson=1,es,onChange}:Picker){
 const names=titlesFor(lab,es);
 return <div className="ncl-picker">
  <button type="button" data-lesson-prev disabled={lesson===1} onClick={()=>onChange(lesson-1)} aria-label={es?"Lección anterior":"Previous lesson"}>‹</button>
  <label><small>{es?"Lección":"Lesson"} {lesson} / {names.length}</small>
   <select aria-label={es?"Elegir lección":"Choose lesson"} data-pick-lesson value={lesson} onChange={e=>onChange(+e.currentTarget.value)}>
    {names.map((title,i)=><option value={i+1} key={i}>{title}</option>)}
   </select>
  </label>
  <button type="button" data-lesson-next disabled={lesson===names.length} onClick={()=>onChange(lesson+1)} aria-label={es?"Siguiente lección":"Next lesson"}>›</button>
 </div>;
}
export function updateLesson(lesson:number){
 const url=new URL(location.href);
 if(lesson>1)url.searchParams.set("lesson",String(lesson));else url.searchParams.delete("lesson");
 history.replaceState(history.state,"",url);
}
