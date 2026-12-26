// what Blender needs to know of the site: every drink (drinks.json) and bottle (ings.json). From the repository root:
// node --import ./tests/support/alias.mjs art/3b/export.mjs <work folder>
import { COCKTAILS } from "@/core/data/cocktails.ts";
import { INGREDIENTS } from "@/core/data/ingredients.ts";
import { analyse } from "@/core/balance.ts";
import { layersOf } from "@/core/layers.ts";
import { writeFileSync } from "node:fs";
const S = `${process.argv[2] ?? "."}/`;
const FIZ=new Set(["soda","tonic","ginger-beer","ginger-ale","cola","lemonade","pink-tonic","kombucha","kvass","champagne","prosecco","sparkling-rose","zero-sparkling"]);
const D=COCKTAILS.map(c=>{const a=analyse(c.parts,c.method);let ly=null;try{ly=c.method==="layer"?layersOf(c,c.parts):null}catch{}
 return{id:c.id,w:c.world,gl:c.glass,ice:c.ice,g:c.garnish,m:c.method,col:a.color,op:a.opaque,foam:c.parts.some(p=>["egg-white","aquafaba"].includes(p.id)),fiz:c.parts.some(p=>FIZ.has(p.id)),hot:!!c.hot||c.glass==="toddy",cream:c.parts.some(p=>["cream","coconut","coconut-milk","baileys","ayran"].includes(p.id)),ly,v:Math.round(a.finalVolume)}});
writeFileSync(S+"drinks.json",JSON.stringify(D));
writeFileSync(S+"ings.json",JSON.stringify(INGREDIENTS.map(i=>({id:i.id,n:i.name.tr,cat:i.category,sh:i.shape,col:i.color,t:i.tint,gl:i.glass,cap:i.cap??i.capColor,abv:i.abv,z:!!i.zero}))));
