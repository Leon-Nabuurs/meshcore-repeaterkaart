// Home Assistant extra_module_url. Bind only to MeshCore Chat's message menu.
const bubbleTag = "meshcore-message-bubble";
const panelTag = "meshcore-chat-panel";

function element(tag, className, label) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (label != null) el.textContent = label;
  return el;
}

function addAction(event) {
  const path = event.composedPath();
  const bubble = path.find(el => el.localName === bubbleTag);
  if (!bubble || !path.some(el => el.matches?.(".bubble[data-msg-id]"))) return;
  const panel = path.find(el => el.localName === panelTag);
  // Lit sets _selectedMessage in its click handler and renders asynchronously.
  requestAnimationFrame(async () => {
    await bubble.updateComplete;
    const menu = bubble.shadowRoot?.querySelector(".message-dialog");
    if (!menu || menu.querySelector("[data-repeater-map]")) return;
    const routes = routesOf(bubble._selectedMessage);
    const action = element("button", "message-dialog-action");
    action.type = "button";
    action.dataset.repeaterMap = "";
    action.innerHTML = '<svg aria-hidden="true" width="20" height="20" style="margin-right:16px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17M15 5v17"/></svg>';
    if (routes.length) {
      action.append("Toon op kaart");
      action.onclick = () => openMap(routes, panel);
    } else {
      action.append("Geen repeaterroute beschikbaar");
      action.disabled = true;
      action.style.cssText = "opacity:.65;cursor:default;font-size:13px";
    }
    menu.style.maxHeight = "90dvh";
    menu.style.overflowY = "auto";
    menu.querySelector(".message-dialog-action:last-of-type")?.after(action);
  });
}

function openMap(routes, panel) {
  const host = element("div");
  const root = host.attachShadow({ mode: "open" });
  const css = element("style", "", mapStyles);
  const dialog = element("dialog");
  dialog.setAttribute("aria-labelledby", "map-title");
  dialog.lang = "nl";
  dialog.innerHTML = `
    <header>
      <div><small>MeshCore Chat</small><h2 id="map-title">Repeaterkaart</h2></div>
      <select id="routes" aria-label="Ontvangstroute"></select>
      <button id="close" aria-label="Sluiten" autofocus>×</button>
    </header>
    <div class="tools">
      <label><input id="bands" type="checkbox" checked> Frequenties tonen</label>
      <span>Geschat</span>
      <details id="countries" hidden><summary>Landen</summary><div>
        <strong id="automatic"></strong>
        <p>Extra landen voor alle gebruikers en radio’s</p>
        <fieldset id="countryList" aria-label="Extra landen"></fieldset>
        <button id="saveCountries">Opslaan</button>
        <output id="savedCountries" role="status"></output>
      </div></details>
      <details id="legend"><summary>Legenda</summary><div>
        <b style="color:#2563EB">●</b> 868 MHz &nbsp; <b style="color:#16A34A">●</b> 433 MHz<br>
        <b style="color:#F59E0B">⇄</b> Waarschijnlijke bridge<br>
        <b style="color:#94A3B8">●</b> Onbekend of gemengde groep<br>
        ━ Herkenbaar aan naam<br>┄ Afgeleid uit buren<br>
        De radio meet geen frequentie per stap. Tik op een groep om in te zoomen.
      </div></details>
    </div>
    <main>
      <div class="left"><section aria-label="Landkaart">
        <div id="map"></div>
        <button id="fit">Hele route</button>
        <div id="empty" role="status">Repeaters ophalen…</div>
        <div id="warning" hidden>Kaarttegels niet beschikbaar</div>
      </section><div id="stats"></div></div>
      <aside>
        <div id="summary" aria-live="polite"></div>
        <div id="source"><span id="status" role="status"></span>
          <button id="refresh" hidden aria-label="Openbare kaart vernieuwen" title="Openbare kaart vernieuwen">↻</button>
        </div>
        <ol aria-label="Repeaters in berichtvolgorde"></ol>
      </aside>
    </main>`;
  root.append(css, dialog);
  document.body.append(host);
  const find = id => root.getElementById(id);
  const select = find("routes"), list = root.querySelector("ol");
  const empty = find("empty"), fit = find("fit");
  const toggle=find("bands");
  const preference="meshcore.repeaterkaart.bands";
  try { toggle.checked=localStorage.getItem(preference)!=="off"; } catch {}
  toggle.onchange=()=>{
    try { localStorage.setItem(preference,toggle.checked?"on":"off"); } catch {}
    if(nodes) draw();
  };
  const choices = routes.map(() => new Map());
  routes.forEach(({ number }, i) => select.add(new Option("Route " + number, i)));
  select.hidden = routes.length < 2;
  select.disabled = true;
  fit.disabled = true;

  const refresh = find("refresh"), status = find("status");
  let map, layers, observer, nodes, cached = false, downloading, drawPins;
  const L = getLeaflet();
  function keydown(e) {
    // The underlying chat has a document-level focus trap.
    if (!dialog.open) return;
    if (e.key === "Escape" || e.key === "Tab") e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      dialog.close();
    }
  }
  window.addEventListener("keydown", keydown, true);
  dialog.onclose = () => {
    downloading?.abort();
    window.removeEventListener("keydown", keydown, true);
    observer?.disconnect();
    map?.remove();
    host.remove();
  };
  find("close").onclick = () => dialog.close();
  dialog.onclick = e => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    }
  };
  dialog.showModal();

  function initMap() {
    map = L.map(find("map"), { attributionControl: false, zoomControl: false });
    L.control.zoom({ zoomInTitle: "Inzoomen", zoomOutTitle: "Uitzoomen" }).addTo(map);
    L.control.attribution({ prefix: false }).addTo(map);
    const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, referrerPolicy: "strict-origin-when-cross-origin",
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    });
    tiles.on("tileerror", () => { find("warning").hidden = false; });
    tiles.on("loading", () => { find("warning").hidden = true; });
    tiles.addTo(map);
    layers = L.layerGroup().addTo(map);
    map.on("zoomend", () => drawPins?.());
    observer = new ResizeObserver(() => {
      if (!dialog.open || fit.disabled) return;
      map.invalidateSize();
      fit.onclick();
    });
    observer.observe(find("map"));
  }

  function draw(focusIndex) {
    const ix = select.selectedIndex;
    const {hops,edges,stats} = analyse(resolveRoute(routes[ix].codes, nodes, choices[ix]));
    const show=toggle.checked;
    const longest=stats.longest;
    const summary=find("stats");
    summary.replaceChildren();
    const line=(value)=>summary.append(element("div","",value));
    line("≈ "+lengthText(edges.length?stats.total:null)+" · "+hops.length+" hops"+
      (show?" · "+stats.bridges+" vermoedelijke bridges":"")+(stats.missing?" · onvolledig":""));
    if(show) line("433 MHz "+lengthText(stats[433])+" · 868 MHz "+lengthText(stats[868])+
      " · Onbekend "+lengthText(stats.unknown)+(stats.bridge?" · Bridge "+lengthText(stats.bridge):""));
    line("Langste radioverbinding "+(longest?longest.from+" → "+longest.to+" · "+lengthText(longest.meters):"—")+
      (stats.missing?" · "+stats.missing+" zonder afstand":""));
    const placed = hops.filter(h => h.point);
    const rows = [];
    list.replaceChildren();
    list.scrollTop = 0;
    const saved = new Set(hops.filter(h => h.node?.added).map(h => h.node.key));
    find("summary").textContent = placed.length + " van " + hops.length + " op de kaart · " +
      saved.size + " in contacten";
    fit.disabled = !placed.length;
    empty.hidden = !!placed.length;
    empty.textContent = "Geen eenduidige locaties. Bekijk de repeaterlijst.";
    drawPins = null;
    layers?.clearLayers();
    if (placed.length && !map) initMap();

    function highlight(group) {
      for (const row of rows) row.classList.remove("active");
      for (const hop of group) rows[hop.number - 1].classList.add("active");
      rows[group[0].number - 1].scrollIntoView({ block: "nearest" });
    }
    if (placed.length) {
      map.invalidateSize();
      fit.onclick = () => map.fitBounds(placed.map(h => h.point), {
        paddingTopLeft: [52, 48], paddingBottomRight: [52, 48], maxZoom: 13, animate: false
      });
      fit.onclick();
      for (const edge of edges) {
        const part=edge.points;
        L.polyline(part, { color: "white", weight: 7, interactive: false }).addTo(layers);
        L.polyline(part, { color: show?palette[edge.kind]:"#12665d", dashArray:show&&edge.inferred?"7 6":null, weight: 4, interactive: false }).addTo(layers);
      }
      const pins = L.layerGroup().addTo(layers);
      function putPin(group) {
        const consecutive = group.length > 2 && group.at(-1).number === group[0].number + group.length - 1;
        const change=show && group.some(h=>h.bridge);
        const label = (change?"⇄ ":"") + (consecutive ? group[0].number + "–" + group.at(-1).number :
          group.length > 3 ? group[0].number + "+" + (group.length-1) : group.map(h => h.number).join("·"));
        const names = group.map(h => h.number + ". " + h.node.name + " · " + originLabel(h.node)).join(" / ");
        const width = Math.max(32, 16 + 8 * label.length);
        const band=group.every(h=>h.band===group[0].band)?group[0].band:null;
        const color=change?"bridge":band||"unknown";
        const icon = L.divIcon({ className: show ? "pin freq f"+color : group.some(h=>h.node.added) ? "pin saved" : "pin", html: label, iconSize: [width, 32] });
        const marker = L.marker(group[0].point, { icon, title: names, keyboard: true }).addTo(pins);
        marker.bindTooltip(element("span", "", names), { direction: "top", offset: [0, -13] });
        marker.on("click", () => {
          highlight(group);
          if (group.length > 1) map.fitBounds(group.map(h=>h.point), {padding:[55,55],maxZoom:18});
        });
      }
      drawPins = () => {
        pins.clearLayers();
        const clusters = [];
        for (const hop of placed) {
          const pixel = map.latLngToLayerPoint(hop.point);
          const cluster = clusters.find(c => Math.abs(pixel.x-c.pixel.x)<70 && Math.abs(pixel.y-c.pixel.y)<35);
          if (cluster) cluster.hops.push(hop);
          else clusters.push({pixel,hops:[hop]});
        }
        for (const cluster of clusters) putPin(cluster.hops);
      };
      drawPins();
    }

    hops.forEach(({ number, code, matches, node, point }, index) => {
      const row = element("li");
      rows.push(row);
      const info = element("div");
      const title = element(point ? "button" : "strong", "name",
        node?.name || (matches.length ? "Meerdere repeaters" : "Onbekende repeater"));
      if (point) {
        title.type = "button";
        title.onclick = () => {
          map.setView(point, Math.max(map.getZoom(), 12));
          highlight([hops[index]]);
        };
      }
      const detail = point ? point.map(n => n.toFixed(5)).join(", ") :
        node ? "Geen locatie" : matches.length ? "Kies een repeater" : "Geen overeenkomst";
      info.append(title, element("div", "detail", (code || "?") + " · " + detail));
      if (node) info.append(element("span", "source-tag " + (node.added ? "saved" : node.local ? "seen" : "public"), originLabel(node)));
      const hop=hops[index], edge=hop.incoming;
      if (number>1) info.append(element("div","detail","Vanaf "+(number-1)+" · "+(edge?"≈ "+lengthText(edge.meters):"afstand onbekend")+
        (show && edge?.kind==="bridge"?" · ⇄ vermoedelijke bridge":show && edge?.kind==="unknown"?" · band onbekend":"")));
      if (show) {
        info.append(element("div","radio",[hop.type,hop.band?hop.band+" MHz":"band onbekend",hop.supply].filter(Boolean).join(" · ")),
          element("div","detail",hop.confidence+" · "+hop.reason));
      }
      if (matches.length > 1) {
        const picker = element("select");
        picker.setAttribute("aria-label", "Repeater kiezen voor stap " + number);
        picker.add(new Option("Onbekend laten", ""));
        for (const c of matches) {
          picker.add(new Option(c.name + (c.country ? " ("+c.country+")" : "") + " · " + originLabel(c) + " · " + c.key.slice(0, 12) + (c.point ? "" : " (geen locatie)"), c.key));
        }
        picker.value = node?.key || "";
        picker.onchange = () => {
          choices[ix].set(index, picker.value);
          draw(index);
        };
        info.append(picker);
      }
      row.append(element("span", show ? "number freq f"+(hop.band||"unknown") : point ? "number placed" + (node.added ? " saved" : "") : "number", number), info);
      list.append(row);
    });
    if (focusIndex != null) rows[focusIndex].querySelector("select").focus();
  }

  async function load() {
    const position = companionPosition(panel);
    const polygons = loadBorders();
    const country = position && countryAt(position, polygons);

    const request = { type: "meshcore_chat/get_contacts" };
    if (panel?._selectedEntryId) request.entry_id = panel._selectedEntryId;
    const fallback = panel?._contacts;
    try {
      const result = await panel.hass.callWS(request);
      if (!Array.isArray(result?.contacts)) throw new Error("contacts");
      nodes = repeaters(result.contacts);
    } catch {
      cached = true;
      nodes = repeaters(Array.isArray(fallback) ? fallback : []);
    }
    if (!dialog.open) return;
    select.disabled = false;
    select.onchange = () => draw();
    const local = nodes;
    const note = cached ? (local.length ? " · contacten uit geheugen" : " · contacten niet beschikbaar") : "";
    const helper = "input_text.meshcore_repeaterkaart_landen";
    const state = panel.hass.states?.[helper]?.state;
    const names = typeof Intl.DisplayNames === "function" && new Intl.DisplayNames(["nl"], {type:"region"});
    const label = code => names ? names.of(code) : code;
    const supported = [...new Set(polygons.map(([code])=>code))].filter(c=>/^[A-Z]{2}$/.test(c));
    const extra = (state || "").split(",").map(c=>c.trim().toUpperCase()).filter(c=>supported.includes(c));
    const settings = find("countries"), save = find("saveCountries"), result = find("savedCountries");
    if (state !== undefined && state !== "unavailable") {
      settings.hidden = false;
      find("automatic").textContent = country ? "Automatisch: "+label(country) : "Land van companion onbekend";
      settings.ontoggle = () => { if (settings.open) find("legend").open=false; };
      find("legend").ontoggle = () => { if (find("legend").open) settings.open=false; };
      const box = find("countryList");
      for (const code of supported.sort((a,b)=>label(a).localeCompare(label(b),"nl"))) {
        const row = element("label"), input = element("input");
        input.type="checkbox";
        input.value=code;
        input.checked=extra.includes(code);
        row.append(input, label(code)+" ("+code+")");
        box.append(row);
      }
      save.onclick = async () => {
        const selected = [...box.querySelectorAll("input:checked")].map(e=>e.value);
        const value = selected.join(",");
        if (value.length>255) { result.textContent="Kies maximaal 85 landen."; return; }
        box.disabled=save.disabled=true;
        try {
          await panel.hass.callService("input_text","set_value",{entity_id:helper,value});
          if (!dialog.open) return;
          result.textContent="Opgeslagen. Nieuwe lijsten binnen 15 min. Gebruik daarna ↻.";
          showCountries(selected);
        } catch {
          result.textContent="Opslaan mislukt. Controleer je rechten voor MeshCore extra landen.";
        } finally { box.disabled=save.disabled=false; }
      };
    }

    function showCountries(selected) {
      downloading?.abort();
      downloading=null;
      refresh.disabled=false;
      const codes = [...new Set([country,...selected].filter(Boolean))];
      refresh.hidden=!codes.length;
      if (!codes.length) {
        nodes=local;
        status.textContent="Land van companion onbekend · alleen lokaal"+note;
        draw();
        return;
      }
      const borders=polygons.filter(([c])=>codes.includes(c));
      const sources=codes.map(code=>{
        const area=borders.filter(([c])=>c===code);
        return {code,area,data:cachedDirectory(code,area)};
      });
      function renderDirectory() {
        const unique=new Map();
        for (const source of sources) for (const node of source.data?.nodes || []) {
          if (!unique.has(node.key)) unique.set(node.key,{...node,country:source.code});
        }
        nodes=combineNodes(local,[...unique.values()],borders);
        status.textContent=sources.map(({code,data,failed})=>{
          const count=data?.nodes.length;
          return label(code)+" · "+(data ? count+(count===1?" repeater · ":" repeaters · ")+
            new Date(data.time).toLocaleDateString("nl-NL")+(failed?" · bewaarde kaart":"") :
            failed?"lijst niet beschikbaar":"alleen lokaal");
        }).join(" | ")+note;
        draw();
      }
      async function update(targets) {
        refresh.disabled=true;
        const controller=downloading=new AbortController();
        const timeout=setTimeout(()=>controller.abort(),45000);
        try {
          await Promise.all(targets.map(async source=>{
            try {
              source.data=await downloadDirectory(source.code,source.area,controller.signal);
              source.failed=false;
            } catch { source.failed=true; }
          }));
        } finally {
          clearTimeout(timeout);
          if (dialog.open && downloading===controller) {
            refresh.disabled=false;
            renderDirectory();
          }
        }
      }
      refresh.onclick=()=>update(sources);
      renderDirectory();
      const stale=sources.filter(({data})=>!data || Date.now()-data.time>86400000 || data.time>Date.now());
      if (stale.length) update(stale);
    }
    showCountries(extra);
  }
  load().catch(error => {
    empty.hidden = false;
    empty.textContent = "De kaart kon niet worden getekend.";
    console.error("MeshCore Repeaterkaart", error);
  });
}

const installed = Symbol.for("meshcore.repeaterkaart");
if (!window[installed]) {
  window[installed] = true;
  document.addEventListener("click", addAction, true);
}
