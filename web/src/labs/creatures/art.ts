const files=import.meta.glob("../../assets/creatures/wild-*.webp",{eager:true,import:"default"}) as Record<string,string>;
export const art=Object.keys(files).sort().map(key=>files[key]);
