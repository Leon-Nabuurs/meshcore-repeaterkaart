import assert from "assert";
import {languages,dictionaries,localization} from "../src/i18n.mjs";
import {analyse,lengthText} from "../src/bands.mjs";
import {originLabel} from "../src/public-map.mjs";

assert.equal(localization().language,"en");
assert.equal(localization({language:"ja"}).language,"en");
assert.equal(localization({language:"pt_BR"}).locale,"pt-BR");
assert.equal(localization({locale:{language:"fr-CA"},language:"en"}).language,"fr");
for(const language of languages) {
  const {t,locale}=localization({language});
  assert.equal(Object.keys(t).length,Object.keys(dictionaries[0]).length);
  for(const [key,value] of Object.entries(t)) assert.ok(value?.trim(),language+" "+key);
  assert.equal(originLabel({added:true},t),t.contact);
  assert.equal(lengthText(1750,locale),language==="en"?"1.8 km":"1,8 km");
  const route=["R8/0","A","R8/O","B","C","R8"].map((name,i)=>({node:{name},point:[40+i,-8]}));
  const result=analyse(route,t);
  assert.equal(result.hops[0].type,t.repeater);
  assert.equal(result.hops[1].confidence,t.inferred);
  assert.equal(result.hops[2].supply,t.solar);
  assert.equal(result.hops[3].confidence,t.unknown);
  assert.deepEqual(result.edges.map(e=>e.kind),[868,868,"unknown","unknown","unknown"]);
}
console.log("Languages OK");
