const query=new URLSearchParams(location.search);
const ch=Number(query.get('ch'));
const plaza=query.get('mode')==='plaza';
const film=query.get('mode')==='film';
if(plaza||film||ch>=1&&ch<=6)import('./main.js');
else{
  const es=(query.get('lang')||navigator.language).startsWith('es');
  import('./street.js').then(m=>m.start(es)).catch(error=>{
    console.error(error);
    const node=document.getElementById('loader')||document.body;
    node.replaceChildren();
    const retry=document.createElement('button');
    retry.textContent=es?'Reintentar la cancha 3D':'Retry the 3D court';
    retry.onclick=()=>location.reload();
    const clips=document.createElement('a');
    clips.textContent=es?'Jugar con videos':'Play the filmed challenges';
    clips.href='?ch=4&lang='+(es?'es-MX':'en');
    node.append(retry,clips);
  });
}
