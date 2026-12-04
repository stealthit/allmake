export const experienceRoutes={production:'mes-wms',bigdata:'big-data',safety:'safety',groupware:'groupware',quality:'vision-ai',twin:'digital-twin'};
export function experienceHash(key){return Object.hasOwn(experienceRoutes,key)?'#experience/'+experienceRoutes[key]:null;}
export function experienceKey(hash,fallback='production'){
 if(hash==='#experience')return Object.hasOwn(experienceRoutes,fallback)?fallback:'production';
 if(!hash.startsWith('#experience/'))return null;
 const id=hash.slice('#experience/'.length);
 return Object.keys(experienceRoutes).find(key=>experienceRoutes[key]===id)||null;
}
export function activeSection(sections,offset){
 let active=null;for(const section of sections)if(section.top<=offset)active=section.id;return active;
}
