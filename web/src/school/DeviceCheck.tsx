import {useState} from "react";
import {language,tFor} from "./common";
import {automatic,observations,labels,runChecks,deviceCsv,type Mark,type DeviceResult} from "./deviceChecks";
import "./deviceCheck.css";

export function DeviceCheck({es}:{es:boolean}){
  const t=tFor(es),l=+es;
  const [result,setResult]=useState<DeviceResult>();
  const [manual,setManual]=useState<Mark[]>([]);
  const [busy,setBusy]=useState(false);
  const [error,fail]=useState(false);
  const done=manual.filter(x=>x==="pass").length;
  async function begin(){
    setBusy(true);setResult(undefined);fail(false);
    try{setResult(await runChecks());}catch{fail(true);}finally{setBusy(false);}
  }
  function save(){
    if(!result)return;
    const url=URL.createObjectURL(new Blob([deviceCsv(result,manual,es)],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download=es?"Nico-pruebas.csv":"Nico-device-check.csv";a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  return <div className="device-page">
    <div className="dc-top"><small>{t("BEFORE CLASS","ANTES DE CLASE")}</small>
      <h1>{t("Check this device","Probar este dispositivo")}</h1>
      <p>{t("Run this on each device type and the network your class will use. Use test seats. Keep student records closed.",
        "Haz la prueba con cada tipo de dispositivo y en la red del grupo. Usa lugares de prueba. Mantén cerrados los expedientes del alumnado.")}</p>
      <button type="button" className="sch-btn sch-yellow" data-run-check onClick={begin} disabled={busy}>
        {busy?t("Checking…","Comprobando…"):result?t("Check again","Volver a probar"):t("Run four checks","Ejecutar cuatro pruebas")} →</button>
      <p>{t("Checks use temporary data and contact only this site's class service. No room is created.",
        "Las pruebas usan datos temporales y solo consultan el servicio del aula de este sitio. No se crea una sala.")}</p>
    </div>
    <div className="sch-card dc-auto">
      <h2>{t("Browser and connection","Navegador y conexión")}</h2>
      <p role="status" data-auto-count>{result?t("Automatic checks passed","Pruebas automáticas superadas")+" · "+result.checks.filter(x=>x==="pass").length+" / "+automatic.length:busy?t("Running checks…","Ejecutando pruebas…"):t("Waiting to start","Sin iniciar")}</p>
      {error&&<p role="alert">{t("Refresh this page and try again.","Actualiza la página y vuelve a intentarlo.")}</p>}
      {automatic.map((a,i)=>{
        const mark=result?.checks[i]??"untested";
        return <div key={i} className="dc-check" data-automatic={i}><div><b>{a[l]}</b>
          <span data-mark={mark}>{labels[mark][l]}</span></div>
          {mark==="retry"&&<p>{a[2+l]}</p>}</div>;
      })}
      <p className="dc-note">{t("A saved page does not guarantee every workshop will open offline. A service reply does not measure classroom capacity.",
        "Guardar la página no garantiza que todos los talleres abran sin conexión. Una respuesta del servicio no mide la capacidad del aula.")}</p>
    </div>
    <section className="sch-card dc-manual">
      <h2>{t("Try it in the classroom","Prueba en el aula")}</h2>
      <p>{t("Manual checks passed","Pruebas manuales superadas")} · {done} / {observations.length}</p>
      <p>{t("Keep this tab open. Open the sample in another tab while online. Turn off the connection, then reload the sample.",
        "Mantén esta pestaña abierta. Abre la prueba en otra pestaña con conexión. Desconecta la red y vuelve a cargar la prueba.")}</p>
      <a className="sch-btn" target="_blank" rel="noopener noreferrer" href={"/school/?do=periodic&task=sep&lang="+language(es)}>
        {t("Open sample lesson","Abrir lección de prueba")} ↗</a>
      {observations.map((a,i)=><label key={i} className="dc-check"><b>{i+1}. {a[l]}</b>
        <select data-observation={i} value={manual[i]??"untested"} onChange={e=>{
          const next=[...manual]; next[i]=e.target.value as Mark;setManual(next);
        }}>{(["untested","pass","retry"] as Mark[]).map(k=><option key={k} value={k}>{labels[k][l]}</option>)}</select>
      </label>)}
      <p className="dc-note">{t("Results stay in this tab until you leave. Run the automatic checks before saving. A new run keeps the manual selections.",
        "Los resultados se conservan en esta pestaña hasta salir. Ejecuta las pruebas automáticas antes de guardar. Al repetirlas se mantienen las selecciones manuales.")}</p>
      <div className="sch-row">
        <button type="button" data-device-save className="sch-btn" disabled={!result||busy} onClick={save}>{t("Save results","Guardar resultados")} ↓ CSV</button>
        <button type="button" className="sch-btn" data-device-reset disabled={busy} onClick={()=>{setResult(undefined);setManual([]);fail(false);}}>{t("Reset","Reiniciar")}</button>
      </div>
    </section>
  </div>;
}
