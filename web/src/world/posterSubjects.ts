import type { LocalProfile, NicoProfessionId } from "../types";
import type { RenderableMovieCharacter } from "../showtime/movieRenderer";
import { mergeAnimalLibrary } from "../FeatureArt";
import { localizeAnimalCompat } from "../i18n/animalsCompat";
import professions from "../catalogs/nico-professions.json";
import extraProfessions from "../catalogs/nico-professions-phase2-extra.json";
import { PET_SPRITES } from "./PetArt";
import { PREMIUM_MONSTER_BODIES, monsterBodyArtStyle } from "./monsterArt";
import { optionLabel } from "../i18n/options";
import starwhale from "../assets/art/starwhale-rider.webp";
import { RIFT_SAMPLE } from "../game/monsterRift";
import sparky from "../assets/pets/sparky-idle-v2.webp";
import castAtlas from "../assets/art/studio-arcade-cast.webp";
import fishNames from "./posterFish.json";
import castNames from "./posterCast.json";
import { safariTitle } from "./TimberlineEntry";

const english:Record<string,string>={"Rayo de Jade":"Jade Lightning","Coyote de Cobre":"Copper Coyote","Garza Nocturna":"Night Heron","Rey del Cráter":"Crater King","Ajolote Rosa":"Pink Axolotl","El Mil Usos":"Jack of All Trades","Reina Relámpago":"Lightning Queen","Mamut de Obsidiana":"Obsidian Mammoth"};
export type PosterSubject = RenderableMovieCharacter & { group: string; aliases?: string[] };
export function posterSubjects(profile: LocalProfile): PosterSubject[] {
  const lang = profile.language, es = lang === "es-MX";
  const friends = es ? "Amigos" : "Friends", team = es ? "Mi equipo" : "My team";
  const list: PosterSubject[] = [];
  const add = (group: string, kind: PosterSubject["kind"], id: string, name: string, detail: Partial<PosterSubject> = {}) =>
    list.push({ group, kind, id, name, key: kind === "friend" || kind === "nico" ? id : kind + ":" + id, ...detail });
  add(friends,"nico","Nico","Nico");
  for (const name of ["Becca","Lua"]) add(friends,"friend",name.toLowerCase(),name,{key:name});
  add(friends,"robot","BoltBot","BoltBot");
  add(friends,"friend","Sparky","Sparky",{portrait:{source:sparky}});
  for (const robot of [profile.robot,...profile.robots.filter(r=>r.id!==profile.robot.id)]) add(team,"robot",robot.id,robot.name,{robot});
  for (const monster of profile.monsters) add(team,"monster",monster.id,monster.name,{monster});
  for (const pet of profile.pets) add(team,"pet",pet.id,pet.name,{pet});
  add(es?"Sala de juegos":"Arcade","monster",RIFT_SAMPLE.id,RIFT_SAMPLE.name,{monster:RIFT_SAMPLE});
  add(es?"Sala de juegos":"Arcade","friend","starwhale",es ? "Ballena estelar" : "Starwhale",{portrait:{source:starwhale}});
  add(es?"Sala de juegos":"Arcade","friend","flame-dragon",es ? "Dragón de fuego" : "Flame Dragon",{portrait:{source:"/games/moonpaw/assets/flame-dragon.webp"}});
  add(es?"Sala de juegos":"Arcade","friend","world-eater",es ? "Devoramundos" : "World Eater",{portrait:{source:"/games/moonpaw/assets/world-eater.webp",rect:[0,0,800,530]}});
  castNames.forEach(([group,name,spanish],i)=>{
    const heading=group==="Safari" ? safariTitle[lang] : es && group==="Dinosaurs" ? "Dinosaurios" : es && group==="Arcade"?"Sala de juegos":group;
    // Keep saved poster keys stable across languages and the game rename.
    add(heading,"friend","arcade:"+name,es ? spanish || name : english[name] || name,{
      aliases:spanish ? [name,spanish] : undefined,
      portrait:{source:castAtlas,rect:[i%8*256,Math.floor(i/8)*320,256,320]},
    });
  });
  for (const outfit of [...professions,...extraProfessions]) add(es?"Vestuario de Nico":"Nico’s outfits","nico","outfit:"+outfit.id,
    "Nico · "+outfit.name[lang],{profession:outfit.id as NicoProfessionId});
  for (const [species,source] of Object.entries(PET_SPRITES)) add(es?"Mascotas":"Pets","friend","species:"+species,optionLabel(species,lang),{portrait:{source}});
  for (const body of PREMIUM_MONSTER_BODIES) {
    const style = monsterBodyArtStyle(body,"#ffffff");
    const source = String(style["--monster-body-image" as keyof typeof style]).replace(/^url\(["']?|["']?\)$/g,"");
    add(es?"Monstruos":"Monsters","friend","body:"+body,optionLabel(body,lang),{portrait:{source}});
  }
  for (const animal of mergeAnimalLibrary(profile.animals)) add(es?"Fauna":"Wildlife","animal",animal.id,
    localizeAnimalCompat(animal,lang).name,{animal,aliases:[animal.name,localizeAnimalCompat(animal,"es-MX").name]});
  for (const [id,en,spanish] of fishNames) add("Starfall Anglers","friend","fish:"+id,es ? spanish : en,
    {portrait:{source:"/games/starfall-anglers/assets/"+id+".png"}});
  return list;
}

export function localizedPoster(art:LocalProfile['artwork'][number],profile:LocalProfile,subjects:PosterSubject[]){
 const pairs=[["My Adventure Poster","Mi póster de aventura"],["Untitled Artwork","Obra sin título"],["Explore. Build. Imagine.","Explora. Construye. Imagina."],["A new adventure begins here!","¡Una nueva aventura comienza aquí!"]];
 const copy=(text:string)=>pairs.find(pair=>pair.includes(text))?.[Number(profile.language==="es-MX")]??text;
 return {...art,title:copy(art.title),caption:copy(art.caption??""),subject:subjects.find(s=>s.key===art.subjectKey)?.name??art.subject};
}
