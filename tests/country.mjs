import assert from "assert";
import fs from "fs";
import {repeaters, resolveRoute} from "../src/routes.mjs";
import {countryAt,companionPosition,publicRepeaters,combineNodes,originLabel} from "../src/public-map.mjs";
const borders=JSON.parse(fs.readFileSync(".test/borders.json"));
const pt=borders.filter(([cc])=>cc==="PT");
for(const point of [[37.06,-8.09],[32.65,-16.91],[37.74,-25.67]]) assert.strictEqual(countryAt(point,borders),"PT");
assert.strictEqual(countryAt([37.39,-6.0],borders),"ES");
assert.strictEqual(countryAt([52.36,4.90],borders),"NL");
const states = {"sensor.meshcore_aaaaaa_latitude_one":{state:"37"},"sensor.meshcore_aaaaaa_longitude_one":{state:"-8"},
  "sensor.meshcore_bbbbbb_latitude_two":{state:"52"},"sensor.meshcore_bbbbbb_longitude_two":{state:"4"}};
assert.deepStrictEqual(companionPosition({_selectedDevice:{pubkey_prefix:"AAAAAA11"},hass:{states}}),[37,-8]);
assert.strictEqual(companionPosition({hass:{states}}),null);
const record=(base,lat,lon,added=false)=>({public_key:base.repeat(16),type:2,adv_name:base,adv_lat:lat,adv_lon:lon,added_to_node:added});
const directory=publicRepeaters([record("aabb",37,-8,true),record("aaaa",37.39,-6),record("cccc",38.7,-9.1), record("bbcc",37.4,-8.1)],pt);
assert.strictEqual(directory.length,3);
const local=repeaters([record("aabb",0,0,true),record("eeee",37.1,-8.3),record("dddd",37.39,-6)]);
const all=combineNodes(local,directory,pt);
assert.strictEqual(all.length,4);
const route=resolveRoute(["AA","EE","CC","DD"],all,new Map());
assert.deepStrictEqual(route.map(h=>h.node && originLabel(h.node)),["In contacten","Ontdekt","Alleen op kaart",undefined]);
assert.deepStrictEqual(route[0].point,[37,-8]);
assert.strictEqual(resolveRoute(["AA"],combineNodes(local,[...directory,recordToNode()],pt),new Map())[0].node,undefined);
function recordToNode(){return {key:"AAFF".repeat(16),point:[37.2,-8.5]}}
console.log("Country + contacts OK");
