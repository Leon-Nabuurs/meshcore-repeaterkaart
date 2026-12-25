import assert from "assert";
import {routesOf, repeaters, resolveRoute, segments} from "../src/routes.mjs";

const routes = rxLogData => routesOf({rxLogData});
assert.deepStrictEqual(routes([{path_nodes:["AB", "cd12","cd1234"]},{hop_count:0},{path:"01bc",path_len:2}]),[
  {number:1,codes:["AB","CD12","CD1234"]},{number:3,codes:["01","BC"]}]);
assert.deepStrictEqual(routes([{path:"123456abcdef",path_hash_size:3}])[0].codes,["123456","ABCDEF"]);
assert.deepStrictEqual(routes([{path:"aabbccdd",path_len:2}])[0].codes,["AABB","CCDD"]);
assert.deepStrictEqual(routes([{hop_count:2},{path:"1234",path_len:3},{path:"1212"},{path:"xyz",path_hash_size:1}]),[]);
assert.deepStrictEqual(routesOf(null),[]);
const r = (public_key,adv_lat,adv_lon,type=2) => ({public_key,adv_lat,adv_lon,type});
const contacts=repeaters([r("aabbcc",37,-8),r("aabbcc",37,-8),r("aadd00",38,0),
  r("CC33",0,10),r("CCff",1,2,1),r("eeee",0,0),r("eeff",null,10),r("ddaa",90,0),r("ddbb",4,181)]);
assert.strictEqual(contacts.length,7);
assert.deepStrictEqual(contacts.slice(3).map(n=>n.point),[null,null,null,null]);
const codes = ["AA","AABBCC","cc".toUpperCase(),"FF","CC","CC","AA"];
const hops = resolveRoute(codes,contacts,new Map([[0,"AADD00"]]));
assert.deepStrictEqual(hops.map(h=>h.point),[[38,0],[37,-8],[0,10],undefined,[0,10],[0,10],undefined]);
assert.deepStrictEqual(segments(hops),[[[38,0],[37,-8],[0,10]],[[0,10],[0,10]]]);
assert.strictEqual(hops[6].matches.length,2);
assert.strictEqual(resolveRoute(["AA"],contacts,new Map([[0,"CC33"]]))[0].node,undefined);
assert.strictEqual(routes([{path_nodes:["aa","invalid","bb"]}])[0].codes[1],"");
console.log("Routes OK");
