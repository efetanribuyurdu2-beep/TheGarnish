// what Blender needs to know of the site: every drink (drinks.json) and bottle (ings.json). From the repository root:
// node --import ./tests/support/alias.mjs art/3b/export.mjs <work folder>
import { COCKTAILS } from "@/core/data/cocktails.ts";
import { INGREDIENTS, ingredientById } from "@/core/data/ingredients.ts";
import { analyse } from "@/core/balance.ts";
import { BEERS, FIZZY, planLayers } from "@/core/layers.ts";
import { writeFileSync } from "node:fs";
const S = `${process.argv[2] ?? "."}/`;
const FIZ=FIZZY;
// one thing floated on another without being a "layer" drink: [bottom…, top], and how much of it
const FLOAT={"new-york-sour":["red-wine"],"cafe-bombon":["espresso"],"pharisaer":["cream"],"spanish-coffee":["cream"],"irish-coffee":["cream"]};
const floated=(c)=>{const t=FLOAT[c.id];if(!t)return null;const under=c.parts.filter(p=>!t.includes(p.id)),over=c.parts.filter(p=>t.includes(p.id));const a=analyse(under,c.method);return[{id:"rest",color:a.color,ml:a.finalVolume},...over.map(p=>({id:p.id,color:ingredientById(p.id).color,ml:p.ml}))]};
const D=COCKTAILS.map(c=>{const a=analyse(c.parts,c.method);let ly=null;try{ly=c.method==="layer"?planLayers(c.parts).order.filter(p=>p.ml>0).map(p=>({id:p.id,color:ingredientById(p.id).color,ml:p.ml,op:!!ingredientById(p.id).opaque})):floated(c)}catch{} // op: cream stands milky in its layer, a clear spirit like glass
 return{id:c.id,w:c.world,gl:c.glass,ice:c.ice,g:c.garnish,m:c.method,col:a.color,op:a.opaque,foam:c.parts.some(p=>["egg-white","aquafaba"].includes(p.id)||(BEERS.has(p.id)&&p.ml>=60&&c.ice==="none")),fiz:c.parts.some(p=>FIZ.has(p.id)),hot:!!c.hot||c.glass==="toddy",cream:c.parts.some(p=>["cream","coconut","coconut-milk","baileys","ayran","condensed-milk"].includes(p.id)),ly,v:Math.round(a.finalVolume)}});
// the wine, beer and coffee guide's eighteen (src/data/pours.ts): the pour alone, in its own glass
const P=(id,gl,col,o={})=>({id:"pour-"+id,w:"all",gl,ice:"none",g:"none",m:"build",col,op:false,foam:false,fiz:false,hot:false,cream:false,ly:null,v:150,...o});
const beer={foam:true,fiz:true};
const POURED=[P("sparkling","flute","#ecd48a",{fiz:true}),P("crisp-white","wine","#ece5a6"),P("full-white","wine","#e6c45c"),P("rose","wine","#f0a58f"),P("orange","wine","#d98a35"),P("light-red","wine","#470d14"),P("full-red","wine","#2e0610"),P("fortified","nicknora","#3f0a10"),
 P("lager","beer","#f2ae32",beer),P("wheat","beer","#eab04c",{...beer,op:true}),P("pale-ale","beer","#d9822b",beer),P("amber","snifter","#6a2a0c",{...beer,fh:.5}),P("stout","beer","#1c0f0a",beer),P("cider","wine","#e3b04a",{fiz:true}),
 P("espresso","shot","#2a130a",{ly:[{id:"rest",color:"#2a130a",ml:30},{id:"crema",color:"#b57a3e",ml:6}],hot:true}),P("filter","toddy","#4a2410",{hot:true}),P("cold-brew","rocks","#33180c",{ice:"cube"}),P("turkish","fincan","#5a3420",{op:true,hot:true})];
// red wine is darker in the glass than its colour on paper; a lemon soda is clear; coffee hides what it is mixed with
const LOOK={"sangria":{col:"#4a120f"},"claret-cup":{col:"#47101a"},"smoking-bishop":{col:"#3c0b0c"},"sicak-sarap":{col:"#430f0d"},"rebujito":{op:false,col:"#efe6b4"},"carajillo":{op:false,col:"#2e160a"},"yavas-baslangic":{op:false,col:"#3a1a0a"},"kadife":{col:"#7d3540"},"ca-phe-sua-da":{op:true,col:"#96796a"}};
for(const d of D)Object.assign(d,LOOK[d.id]);
writeFileSync(S+"drinks.json",JSON.stringify([...D,...POURED]));
writeFileSync(S+"ings.json",JSON.stringify(INGREDIENTS.map(i=>({id:i.id,n:i.name.tr,e:i.name.en,cat:i.category,sh:i.shape,col:i.color,t:i.tint,gl:i.glass,cap:i.cap??i.capColor,abv:i.abv,z:!!i.zero}))));
