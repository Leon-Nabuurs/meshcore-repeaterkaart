import assert from "assert";

import {analyse,parseName,isBridge} from "../src/bands.mjs";
import {resolveRoute,repeaters} from "../src/routes.mjs";
const run=(...names)=>analyse(names.map((name,i)=>({node:{name},number:i+1,point:[37+i*.01,-8]})));
for(const [token,band] of [["R8",868],["r4/o",433]]) {
 const {edges,stats}=run(token,token,token);
 assert(edges.every(e=>e.kind===band&&!e.inferred));
 assert.strictEqual(stats.total,stats[band]);
}
assert(run("R4","onbekend","G4/8").edges.every(e=>e.inferred));
assert(run("R4","onbekend","R8").edges.every(e=>e.kind==="unknown"));
assert.strictEqual(parseName("R4 R8").band,null);
assert.strictEqual(parseName("BR8").band,null);
assert.strictEqual(parseName("R8/04").band,null);
assert.strictEqual(parseName("R8/4").band,null);
assert.strictEqual(parseName("R4/0").band,433);
assert.strictEqual(parseName("Site A R8/0").supply,undefined);
assert(parseName("Site A R8/O").supply);
const sba=analyse([
  {number:1,node:{name:"Site A R8/0"},point:[38.11240,-8.88710]},
  {number:2,node:{name:"Site B G8/4/O"},point:[38.11440,-8.97755]},
  {number:3,node:{name:"Site C R8/O"},point:[38.06634,-9.09617]}
]);
assert.strictEqual(sba.hops[0].type,"Repeater");
assert.deepStrictEqual(sba.edges.map(e=>e.kind),[868,868]);
assert.strictEqual(sba.stats.unknown,0);
assert.strictEqual(sba.stats[868],sba.stats.total);
assert.strictEqual(parseName("g4/8/o").band,433);
const left=parseName("Goldra G4/8/O"),right=parseName("Goldra G8/4/O");
assert(isBridge(left,right,100));
assert(!isBridge(left,right,101));
assert(!isBridge(left,parseName("Anders G8/4"),80));
assert(!isBridge(left,left,0));
const contacts=repeaters([{type:2,public_key:"AAAA",adv_name:"R8",adv_lat:37,adv_lon:-8},
 {type:2,public_key:"AABB",adv_name:"R8",adv_lat:38,adv_lon:-8},{type:2,public_key:"DDDD",adv_name:"R8"}]);
for(const id of ["AA","FF","DDDD"]) {
 const result=analyse(resolveRoute(["AAAA",id,"AABB"],contacts,new Map()));
 assert.strictEqual(result.edges.length,0);
 assert.strictEqual(result.stats.missing,2);
 assert.strictEqual(result.stats.longest,null);
}
const chain=run("A G8/4","A G4/8","R4","B G4/8","B G8/4","Site");
const path=chain.hops.map(({node,number},i)=>({node,number,point:[40-[0,0,1,3,3,4][i],-8]}));
const result=analyse(path);
assert.deepStrictEqual(result.edges.map(e=>e.kind),["bridge",433,433,"bridge","unknown"]);
assert.strictEqual(result.stats.bridges,2);
assert.strictEqual(result.stats.bridge,0);
assert(result.stats.longest.meters>100000);
assert.strictEqual(result.hops[5].confidence,"Onbekend");
path[5].node.name+=" R8/O";
assert.strictEqual(analyse(path).edges[4].kind,868);
console.log("Frequenties en bridges OK",result.stats.total);
