import {dictionaries} from "./i18n.mjs";
export const palette = {868:"#2563EB",433:"#16A34A",bridge:"#F59E0B",unknown:"#94A3B8"};

export function parseName(name="", t=dictionaries[1]) {
  const upper=name.toUpperCase();
  // Accept a standalone /0 without assuming it means off-grid (/O).
  const tokens=[...new Set(upper.match(/\b(?:R[48]|G4\/8|G8\/4)\b(?!\/(?!0\b)\d)/g)||[])];
  const token=tokens.length===1 ? tokens[0] : "";
  const gateway=token.startsWith("G");
  const band=token ? (token[1]==="4" ? 433 : 868) : null;
  const flag=upper.match(/\/([OBM])\b/)?.[1];
  return {band, gateway, conflict:tokens.length>1,
    type:gateway?t.gateway:token?t.repeater:t.type,
    supply:({O:t.solar,B:t.battery,M:t.mobile})[flag],
    site: upper.replace(token,"").replace(/\/[OBM0]\b/g,"").replace(/[^A-Z0-9]/g,""),
    confidence:band?t.identified:t.unknown,
    reason:token ? t.code+" "+token+(gateway?" · "+t.side:"") :
      tokens.length>1?t.conflict:t.noCode};
}

export function distance(a,b) {
  if (!a || !b) return null;
  const rad=Math.PI/180;
  const h=Math.sin((a[0]-b[0])*rad/2)**2+
    Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin((a[1]-b[1])*rad/2)**2;
  return 12742000*Math.asin(Math.min(1,Math.sqrt(h)));
}

export function isBridge(a,b,meters) {
  return meters!==null && meters<=100 && a.gateway && b.gateway && a.band!==b.band &&
    (meters<=15 || (a.site.length>=3 && a.site===b.site));
}

export function analyse(route,t=dictionaries[1]) {
  const hops=route.map(h=>{
    const info=parseName(h.node?.name,t);
    if (!h.node) info.reason=h.matches?.length?t.candidates:t.noMatch;
    return {...h,...info};
  });
  // Only infer a single unlabelled, located node between two independent equal codes.
  hops.forEach((h,i)=>{
    const a=hops[i-1], b=hops[i+1];
    if (!h.band && !h.conflict && h.node && h.point && a?.point && b?.point &&
        a.band && a.band===b.band && !a.inferred && !b.inferred) {
      h.band=a.band;
      h.inferred=true;
      h.confidence=t.inferred;
      h.reason=t.neighbors;
    }
  });
  const stats={total:0,433:0,868:0,unknown:0,bridge:0,bridges:0,missing:0,longest:null};
  const edges=[];
  for(let i=1;i<hops.length;i++) {
    const a=hops[i-1], b=hops[i], meters=distance(a.point,b.point);
    if(meters===null) {stats.missing++;continue;}
    const bridge=isBridge(a,b,meters);
    const kind=bridge?"bridge":a.band && a.band===b.band?a.band:"unknown";
    const inferred=kind!=="unknown" && !bridge && [a,b].some(h=>h.inferred===true);
    const edge={from:a.number,to:b.number,points:[a.point,b.point],meters,kind,inferred};
    b.incoming=edge;
    edges.push(edge);
    stats.total+=meters;
    stats[kind]+=meters;
    if(bridge) {
      a.bridge=b.bridge=true;
      stats.bridges++;
    } else if(!stats.longest || meters>stats.longest.meters) stats.longest=edge;
  }
  return {hops,edges,stats};
}

export function lengthText(m,locale="nl-NL") {
  if(m==null) return "—";
  if(m<1000) return (m>0 && m<1?"<1":Math.round(m))+" m";
  return (m/1000).toLocaleString(locale,{maximumFractionDigits:1})+" km";
}
