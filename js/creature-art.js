// Bestiary V2: the three original illustrations are retained; fourteen Figma creature cards replace the old geometric emblems.
export const CREATURE_ART_VERSION='20261213-bestiary2';
const originals=new Set(["slime","gargoyle","dragon"]);
const renewed=new Set(["wisp","raven","mimic","wolf","siren","minotaur","chimera","phoenix","chronos","sphinx","hydra","oracle","specter","titan"]);
export function creatureArt(id){const file=renewed.has(id)?id+'-v2':originals.has(id)?id:'slime';return './assets/monsters/'+file+'.svg?v='+CREATURE_ART_VERSION;}
