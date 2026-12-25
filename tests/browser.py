"""Exercise the actual v0.6.0 chat bubble with a stub radio and local tiles."""
from pathlib import Path
import hashlib
from playwright.sync_api import sync_playwright

panel = Path(".test/meshcore-chat-panel.js")
assert hashlib.sha256(panel.read_bytes()).hexdigest() == "10e453453484ed53685f99a79afd9fb2913257e9f789b821388416109739f172"
markup = """
<!doctype html><meta charset="utf-8"><style>body{background:#243342;color:white;font:16px sans-serif}</style>
<script type="module" src="/panel.js"></script>
<script type="module" src="/map.js"></script>
<script type="module">
const bubble = document.createElement('meshcore-message-bubble');
const contacts = [
  ['aabc','Faro',37.018,-7.93], ['bb01','Albufeira',37.089,-8.25],
  ['bb02','Portimão',37.13,-8.54], ['cc01','Lagos',37.1,-8.67],
  ['dd02','Tavira',37.13,-7.65], ['ee00','Zonder GPS',0,0]
].map(([public_key,adv_name,adv_lat,adv_lon])=>({type:2,public_key,adv_name,adv_lat,adv_lon}));
window.requests=[];
contacts[0].added_to_node=true;
const hass = { locale:{language:"nl-NL"}, language:"en", callService:async(domain,action,data)=>{
  if(domain!=='input_text'||action!=='set_value') throw Error();
  hass.states[data.entity_id].state=data.value;
}, callWS: async r => { requests.push(r); return {contacts} },
  states:{'input_text.meshcore_repeaterkaart_landen':{state:''},'sensor.meshcore_abcdef_latitude_test':{state:'37.0'},
          'sensor.meshcore_abcdef_longitude_test':{state:'-8.0'}} };
// Render only the official bubble. Do not mount the HA panel's network controllers.
const host=document.createElement('meshcore-chat-panel');
host._loadData = host._setupSubscriptions = () => {};
host.render = () => bubble;
host._selectedEntryId='test-radio';
host.hass=hass;
window.radio=host;
const msg={id:'one',sender:'Test',text:'Voorbeeld',mentions:[],timestamp:new Date(),messageType:'channel',
 rxLogData:[{path_nodes:['aa','bb','cc','dd']},{path_nodes:['ee','ff']},{path_nodes:['dd02','ed00']}]};
bubble.group={sender:'Test',messages:[msg,{...msg,id:'two',text:'Ander bericht',rxLogData:[{path_nodes:['dd02']}]},
 {...msg,id:'three',text:'Geen route',rxLogData:[{hop_count:0}]}]};
document.body.append(host);
</script>
"""
lookups=[]
def serve(route):
    url = route.request.url
    if url == "https://test.invalid/":
        return route.fulfill(content_type="text/html; charset=utf-8", body=markup)
    if url == "https://test.invalid/panel.js":
        return route.fulfill(content_type="text/javascript", path=panel)
    if url == "https://test.invalid/map.js":
        return route.fulfill(content_type="text/javascript", path="meshcore-repeaterkaart.js")
    if url == "https://test.invalid/local/meshcore-repeaterkaart-PT.json":
        lookups.append(url)
        if len(lookups)>1:
            return route.fulfill(status=503,headers={"Access-Control-Allow-Origin":"*"})
        import time
        return route.fulfill(json=dict(country="PT",time=int(time.time()*1000),nodes=[
            dict(type=2,adv_name="Porto",adv_lat=41.15,adv_lon=-8.61,public_key="ff"*32),
            dict(type=2,adv_name="Madrid",adv_lat=40.41,adv_lon=-3.70,public_key="ff00"*16)]))
    if url.endswith("/meshcore-repeaterkaart-ES.json"):
        import time
        return route.fulfill(json=dict(country="ES",time=int(time.time()*1000),nodes=[
            dict(type=2,adv_name="Madrid",adv_lat=40.41,adv_lon=-3.70,public_key="ff00"*16),
            dict(type=2,adv_name="Sevilla",adv_lat=37.39,adv_lon=-6,public_key="ed00"*16)]))
    if url.startswith("https://tile.openstreetmap.org/"):
        return route.fulfill(content_type="image/svg+xml",body='<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="100%" height="100%" fill="#d9e8e7"/></svg>')
    route.abort()

with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge",headless=True)
    page = browser.new_page(viewport={"width":1150,"height":820})
    page.set_default_timeout(3500)
    page.route("**/*", serve)
    errors=[]
    page.on('pageerror', lambda e: (errors.append(str(e)),print("ERROR",e.stack)))
    page.on("console",lambda msg: print(msg.text) if msg.type=="error" else None)
    page.goto("https://test.invalid/")
    page.locator('[data-msg-id="one"]').click()
    action=page.locator("[data-repeater-map]")
    action.wait_for()
    assert page.evaluate("requests.length") == 0 and not lookups
    action.click()
    page.locator(".pin").first.wait_for()
    assert page.evaluate("requests") == [{"type":"meshcore_chat/get_contacts","entry_id":"test-radio"}]
    page.get_by_text("Portugal · 1 repeater",exact=False).wait_for()
    assert page.locator("li .source-tag.saved").count()==1
    assert page.locator(".source-tag.seen").count()==2
    assert page.locator(".leaflet-overlay-pane path").count()==2
    assert page.locator("img.leaflet-tile").count()>0
    page.locator("li select").select_option("BB01")
    assert page.locator("li button.name").count()==4
    page.locator(".pin").first.click()
    assert page.locator("li.active").count()==1
    page.screenshot(path=".test/desktop.png")
    page.set_viewport_size({"width":390,"height":844})
    page.wait_for_timeout(300)
    assert page.locator(".pin").evaluate_all("els=>els.every(e=>e.getBoundingClientRect().left>=0 && e.getBoundingClientRect().right<=390)")
    page.screenshot(path=".test/phone.png")
    page.emulate_media(color_scheme="dark")
    assert page.locator("#bands").is_checked()
    page.locator("#legend summary").click()
    assert page.locator("#legend div").is_visible()
    page.locator("#legend summary").click()
    page.locator("#bands").uncheck()
    page.locator("#routes").select_option("1")
    assert page.locator(".pin").count()==1
    assert "Porto" in page.locator("ol").inner_text() and "Madrid" not in page.locator("ol").inner_text()
    assert page.locator(".source-tag.public").count()==1
    page.locator("#countries summary").click()
    es=page.locator('#countryList input[value="ES"]')
    es.check()
    page.locator("#saveCountries").click()
    page.get_by_text("Spanje · 2 repeaters",exact=False).wait_for()
    assert "Madrid" in page.locator("ol select").inner_text()
    assert "Porto" in page.locator("ol select").inner_text()
    page.locator("#countries summary").click()
    page.locator("ol select").select_option("FF00"*16)
    assert "Madrid" in page.locator("ol button.name").inner_text()
    page.locator("#routes").select_option("2")
    assert page.locator("li button.name").all_inner_texts()==["Tavira","Sevilla"]
    assert page.locator(".leaflet-overlay-pane path").count()>0
    page.locator("#refresh").click()
    page.get_by_text("bewaarde kaart",exact=False).wait_for()
    page.locator("#routes").select_option("0")
    assert page.locator("li button.name").count()==4
    page.keyboard.press("Escape")
    page.locator("dialog").wait_for(state="detached")
    action.wait_for()
    page.keyboard.press("Escape")
    page.locator('[data-msg-id="two"]').click()
    action.click()
    page.locator(".pin").wait_for()
    assert page.locator("ol li").count()==1
    assert not page.locator("#bands").is_checked()
    page.locator("#bands").check()
    assert "Tavira" in page.locator("ol").inner_text()
    page.locator("#countries summary").click()
    assert es.is_checked()
    es.uncheck()
    page.locator("#saveCountries").click()
    assert "Spanje" not in page.locator("#status").inner_text()
    page.locator("#countries summary").click()
    page.locator("#close").click()
    page.locator("dialog").wait_for(state="detached")
    page.keyboard.press("Escape")
    page.locator('[data-msg-id="three"]').click()
    action.wait_for()
    assert action.is_disabled()
    assert len(lookups)==2
    page.keyboard.press("Escape")
    import json
    sample={"nodes":[dict(public_key=k+"0"*60,adv_lat=y,adv_lon=-8,type=2,adv_name=n)
        for k,y,n in zip("1001 1002 1003 1004 1005 1006".split(),[41,41,40,38,38,37],
                         ["North G8/4","North G4/8","Middle R4","South G4/8","South G8/4","Coast"])]}
    page.evaluate("""nodes=>{
      const b=radio.shadowRoot.querySelector('meshcore-message-bubble');
      const msg=b.group.messages[0];
      b.group={...b.group,messages:[{...msg,id:'four',rxLogData:[{path_nodes:'1001 1002 1003 1004 1005 1006'.split(' ')}]}]};
      radio.hass.callWS=async()=>({contacts:nodes});
    }""",sample["nodes"])
    page.locator('[data-msg-id="four"]').click()
    action.click()
    page.locator(".pin.fbridge").first.wait_for()
    assert page.locator(".pin.fbridge").count()==2
    assert "⇄" in page.locator(".pin.fbridge").first.inner_text()
    assert "2 vermoedelijke bridges" in page.locator("#stats").inner_text()
    assert page.locator("li .number.f868").count()==2
    assert page.locator("li .number.f433").count()==3
    page.screenshot(path=".test/gateway.png")
    for tag,language,button,title,spain in [
        ("en-US","en","Show on map","Repeater map","Spain"),
        ("nl_BE","nl","Toon op kaart","Repeaterkaart","Spanje"),
        ("pt-PT","pt","Mostrar no mapa","Mapa de repetidores","Espanha"),
        ("es","es","Mostrar en el mapa","Mapa de repetidores","España"),
        ("de-DE","de","Auf Karte zeigen","Repeater-Karte","Spanien"),
        ("fr-FR","fr","Afficher sur la carte","Carte des relais","Espagne"),
        ("it","en","Show on map","Repeater map","Spain"),
    ]:
        page.locator("#close").click()
        page.locator("dialog").wait_for(state="detached")
        page.keyboard.press("Escape")
        page.evaluate("tag=>radio.hass.locale.language=tag",tag)
        page.locator('[data-msg-id="four"]').click()
        action.wait_for()
        assert button in action.inner_text(),tag
        action.click()
        page.locator(".pin.fbridge").first.wait_for()
        assert page.locator("dialog").get_attribute("lang")==language,tag
        assert page.locator("#map-title").inner_text()==title,tag
        assert "undefined" not in page.locator("dialog").inner_text(),tag
        assert page.locator(".tools").evaluate("el=>el.scrollWidth<=el.clientWidth"),tag
        page.locator("#countries summary").click()
        assert spain+" (ES)" in page.locator("#countryList").inner_text(),tag
        print(tag,"OK")
    assert not errors,errors
    print("Browser OK")
    browser.close()
