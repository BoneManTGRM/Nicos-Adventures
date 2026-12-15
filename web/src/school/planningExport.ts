import { type catalogue, subjects, stageText } from "./curriculumData";

export function planningCsv(rows: ReturnType<typeof catalogue>, es: boolean) {
  const l = +es, t = (en:string,mx:string)=>es?mx:en;
  const header = es
    ? ["Taller","N.º","Lección","Objetivo","Evidencia","Vínculo SEP","Fase","Grado","Tarea SEP","Habilidad transversal","Criterio de logro","Página","Fuente SEP","Materia Cambridge","Programa","Tema","Alcance","Etapa","Código","Meta","Tarea Cambridge","Sección","Fuente Cambridge","Materia adicional","Programa adicional","Etapa adicional","Código adicional","Meta adicional","Tarea adicional","Sección adicional","Fuente adicional","Plan de clase","Revisión SEP","Revisión Cambridge","Adaptación"]
    : ["Workshop","No.","Lesson","Goal","Evidence","SEP link","Phase","Grade","SEP task","Cross-curricular skill","Success criterion","Page","SEP source","Cambridge subject","Syllabus","Topic","Scope","Stage","Code","Learning goal","Cambridge task","Section","Cambridge source","Additional subject","Additional syllabus","Additional stage","Additional code","Additional goal","Additional task","Additional section","Additional source","Lesson plan","SEP review","Cambridge review","Adaptation"];
  const values = rows.map(r=>{
    const s=r.sep,c=r.cambridge,e=c.evidence,a=r.supplement;
    return [r.workshop[l],r.lesson,r.title[l],r.objective[l],r.evidence[l],
      r.bridge?t("Cross-curricular task","Tarea transversal"):s?t("Suggested task","Tarea sugerida"):t("Pending","Pendiente"),
      s?.phase,s?.grade,s?.prompt[l],r.bridge?.area[l],r.bridge?.criterion[l],s?.page,s?.url,subjects[c.subject][l],"Cambridge "+e.syllabus,c.label[l],
      e.code?t("Objective","Objetivo"):stageText(e)?t("Stage example","Ejemplo de etapa"):t("Topic","Tema"),
      stageText(e),e.code,e.goal[l],e.task[l],e.section[l],e.source,
      a?subjects[a.syllabus==="0058"?"english":"mathematics"][l]:"",a?"Cambridge "+a.syllabus:"",a&&stageText(a),a?.code,
      a?.goal[l],a?.task[l],a?.section[l],a?.source,
      "/school/?teach="+r.lab+"&lesson="+r.lesson+"&lang="+(es?"es-MX":"en"),t("Pending","Pendiente"),t("Pending","Pendiente"),""];
  });
  function quote(field: string | number | undefined) {
    const text = String(field ?? "").replaceAll('"','""');
    return '"' + (/^\s*[=+@-]/.test(text) ? "'" : "") + text + '"';
  }
  return "\uFEFF"+[header,...values].map(line=>line.map(quote).join(",")).join("\r\n");
}

export function exportPlan(rows:ReturnType<typeof catalogue>,es:boolean) {
  const file=new Blob([planningCsv(rows,es)], {type:"text/csv;charset=utf-8"});
  const url=URL.createObjectURL(file);
  const a=document.createElement("a");
  a.href=url;
  a.download=es?"Nico-Labs-plan-de-clase.csv":"Nico-Labs-lesson-plan.csv";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
