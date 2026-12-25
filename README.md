# MeshCore Repeaterkaart voor Home Assistant

**1.4.0** · Nederlandstalige uitbreiding voor [MeshCore Chat 0.6.0](https://github.com/mwolter805/meshcore-ha-chat/tree/v0.6.0).

Kies **Toon op kaart** bij een ontvangen bericht om de repeaterroute te bekijken. Zie welke repeaters al in je contacten staan, hoeveel kilometer de bekende verbindingen beslaan en welke frequentie de naam suggereert. De kaart combineert lokale contacten met openbare repeaters uit het land van de geselecteerde radio.

[Download installatiepakket v1.4.0](https://github.com/Leon-Nabuurs/meshcore-repeaterkaart/releases/download/v1.4.0/MeshCore-Repeaterkaart-1.4.0.zip) · [Installatie](#installatie) · [Wijzigingen](CHANGELOG.md)

## Extra landen toevoegen

1. Open een bericht in MeshCore Chat en kies **Toon op kaart → Landen**. Bovenaan zie je het automatisch bepaalde land.
2. Vink bijvoorbeeld **Spanje (ES)** aan als je companion in Portugal staat. Je kunt meerdere landen kiezen. Druk op **Opslaan**. De extra landen gelden voor alle gebruikers en radio’s op deze Home Assistant-server.
3. De sensor controleert elke 15 minuten welke landen nodig zijn. Gebruik daarna **↻** op de kaart of open de kaart opnieuw. Een al aanwezige lijst is direct bruikbaar. De status toont per land het aantal repeaters en de datum of een melding als de lijst ontbreekt.
4. Vink een extra land uit en sla op om het te verwijderen. Het automatische land blijft altijd actief. Zonder GPS gebruikt de kaart de handmatig gekozen landen. Zonder GPS én zonder extra landen blijven de lokale contacten over.

De keuze staat in de [Home Assistant-teksthelper](https://www.home-assistant.io/integrations/input_text/) **MeshCore extra landen** (`input_text.meshcore_repeaterkaart_landen`). Je kunt daar ook rechtstreeks een lijst zoals `ES,FR` invullen en de kaart opnieuw openen. Gebruik landcodes van twee letters zonder spaties, maximaal 85 landen. Ongeldige codes worden genegeerd. Om op te slaan heb je schrijfrechten op de helper nodig. Ontbreekt **Landen**, controleer dan of het bijgewerkte YAML-pakket is geladen en of de helper beschikbaar is.

Bij dezelfde korte code in meerdere landen kies je zelf de repeater uit de kandidaten. De kaart combineert gelijke volledige publieke sleutels en bewaart je handmatige keuzes zolang de kaart open is. Het uitschakelen van een land verwijdert de oude bestanden niet. Andere radio’s kunnen dat land nog automatisch gebruiken.

## Installatie

Je hebt een werkende MeshCore Chat met een gekoppelde MeshCore-radio nodig, toegang tot de configuratiemap en een Home Assistant-omgeving waarin `python3` via [Command line](https://www.home-assistant.io/integrations/command_line/) beschikbaar is. De instructies gaan uit van `/config`. De uitbreiding gebruikt een [Home Assistant-package](https://www.home-assistant.io/docs/configuration/packages/) en een [frontendmodule](https://www.home-assistant.io/integrations/frontend/). Installatie gaat handmatig, zonder HACS of extra Python-pakketten.

1. Maak een back-up van je configuratie. Download **MeshCore-Repeaterkaart-1.4.0.zip** bij de GitHub-release. Bij de broncode kun je het pakket zelf bouwen met `python build.py`.
2. Pak de zip lokaal uit. Kopieer onderstaande bestanden en voeg de mappen samen met je bestaande mappen. Vervang geen volledige mappen.

| Bestand in de zip | Bestemming |
| --- | --- |
| `meshcore_kaart.py` | `/config/meshcore_kaart.py` |
| `www/meshcore-repeaterkaart.js` | `/config/www/meshcore-repeaterkaart.js` |
| `packages/meshcore_repeaterkaart.yaml` | `/config/packages/meshcore_repeaterkaart.yaml` |

3. Gebruik je al `packages: !include_dir_named packages`? Ga naar stap 4. Voeg anders in `configuration.yaml` onder het bestaande blok `homeassistant:` de regel `packages:` hieronder toe. Maak het blok alleen aan als het ontbreekt.

```yaml
homeassistant:
  packages: !include_dir_named packages
```

Bij een andere pakketmap gebruik je die bestaande map. Bij `!include_dir_merge_named` moet de inhoud van het pakket onder een extra sleutel `meshcore_repeaterkaart:` worden ingesprongen. Gebruik je expliciet benoemde pakketten, voeg dan onder `packages:` de regel `meshcore_repeaterkaart: !include packages/meshcore_repeaterkaart.yaml` toe. Laad het pakket precies één keer. Het bevat zelf de frontendverwijzing.

4. Controleer de configuratie onder **Ontwikkelaarstools → YAML**. Herstart Home Assistant bij een geldige configuratie. Herlaad de browser met Ctrl+F5 of heropen de app.
5. Controleer in **Ontwikkelaarstools → Statussen** de sensor **MeshCore openbare kaart**. Bij `ok` toont het attribuut `countries` het land, het aantal repeaters en de laatste update per land. Open **MeshCore Chat**, selecteer een bericht met repeatercodes en kies **Toon op kaart**.

### Upgrade vanaf 1.3.0

Vervang alle drie bestanden, controleer de configuratie, herstart Home Assistant en herlaad de browser. De helper wordt met het pakket geïnstalleerd. De standaardselectie bevat alleen het automatisch gevonden land.

### Upgrade vanaf 1.2.x

Vervang alle drie bestanden. Verwijder de oude losse verwijzing naar `/local/meshcore-repeaterkaart.js` uit `frontend.extra_module_url` en behoud andere modules en thema's. Verwijder een lege lijst als dat de laatste module was. Het pakket registreert versie 1.4.0 zelf. Verwijder een eventueel dubbel gedefinieerde oude sensor. Voer stap 4 en 5 opnieuw uit.

### Land en locatie

De sensor zoekt paren zoals `sensor.meshcore_abcdef_latitude_radio` en `sensor.meshcore_abcdef_longitude_radio`. De eerste zes tekens van de publieke sleutel koppelen de sensoren aan de geselecteerde radio. Ook namen zonder het achtervoegsel `_radio` werken. Controleer of beide sensoren numerieke waarden in decimale graden hebben en bij elkaar passen. Bij afwijkende namen kun je de entiteits-ID's aanpassen naar dit patroon. Controleer eerst of bestaande automatiseringen die ID's gebruiken.

- **Geen locatie** zonder extra landen betekent dat de synchronisatie geen bruikbare positie op land vond. Er is geen standaardland. Bij de volgende controle probeert de sensor het opnieuw. Een positie in het chatpaneel alleen volstaat niet voor de serverdownload.
- Voor meerdere radio's worden de landen gecombineerd in één download. Per land ontstaat een eigen bestand. De kaart gebruikt het land van de geselecteerde radio plus de extra landen. Een nieuwe locatie kan tot 15 minuten op de volgende controle wachten. Open de kaart daarna opnieuw.
- **Controleer download** betekent dat minstens één land geen geldige nieuwe lijst kreeg. Controleer de details in `countries`, internettoegang en schrijfrechten in `/config/www`. Bij onbekende locatie of ontbrekende lijst blijven lokale contacten bruikbaar.
- Bij een afwijkend configuratiepad pas je het pad naar Python-script en configuratiemap aan. Het script verwacht de map `www` naast zich.

## De kaart gebruiken

- De nummers volgen de volgorde van de repeatercodes in het bericht. De lijnen verbinden opeenvolgende bekende locaties. De kaart toont geen afzender of ontvanger tenzij die zelf in de repeaterlijst voorkomt.
- Bij meerdere ontvangstpaden kies je bovenaan **Route 1**, **Route 2** enzovoort. Het nummer volgt de volgorde van de ontvangstregistraties. Alleen registraties met repeatercodes hebben een kaart.
- Klik op een naam om in te zoomen. Tik op een markering om de bijbehorende regel te zien. Repeaters op dezelfde locatie delen een markering. **Hele route** brengt alle bekende locaties weer in beeld.
- De plugin zoekt per code naar repeaters in het land van de gekozen companion. De positie van de companion wordt lokaal vergeleken met de vereenvoudigde landsgrenzen van [country-coder](https://github.com/rapideditor/country-coder). Bij grenzen kan dat onnauwkeurig zijn. Als de positie ontbreekt, gebruikt de kaart alleen de lokale lijst.
- **In contacten** (blauw) betekent dat de repeater is toegevoegd aan de radio. **Ontdekt** betekent dat de radio de repeater kent zonder dat die is toegevoegd. **Alleen op kaart** betekent dat de match uit de openbare kaart komt. Het aantal contacten bovenaan telt unieke toegevoegde repeaters. Bij uitgeschakelde frequenties bevat een blauwe groep minstens één toegevoegd contact. Tik erop om in te zoomen.
- De plugin voegt vermeldingen uit beide bronnen samen op publieke sleutel. De lokale naam en geldige lokale coördinaten hebben voorrang. Een korte code kan bij meerdere repeaters passen. Kies dan een naam of laat de stap onbekend. De keuze vervalt bij sluiten. Een unieke match is geen bewijs van de identiteit van de repeater.
- Ontbrekende contacten of coördinaten blijven in de lijst staan. De lijn stopt bij zo'n stap. Locaties zijn de laatst bekende contactlocaties en kunnen sinds ontvangst zijn veranderd. Bij alleen een aantal hops of bij een bericht zonder route zie je **Geen repeaterroute beschikbaar**.
- Sluit met **×** of Escape. De oorspronkelijke berichtacties blijven beschikbaar.

## Gegevens en compatibiliteit

De sensor **MeshCore openbare kaart** draait bij opstarten en daarna om de 15 minuten. Het script slaat een download over als de lokale lijst minder dan 24 uur oud is. De sensor telt de openbare repeaters van alle gevonden landen. De browser bewaart daarnaast een kopie per land. Ook oudere landbestanden blijven staan totdat je ze zelf verwijdert.

Home Assistant vraagt de [officiële MeshCore-kaart](https://map.meshcore.io/api/v1/nodes) op zonder berichtgegevens, sleutels van eigen contacten, land of locatie mee te sturen. De dienst ziet het IP-adres van de server. Het script verwerkt de download in delen en bewaart alleen de openbare repeaters van het gekozen land met naam, type, publieke sleutel en positie. Het bestand `/config/www/meshcore-repeaterkaart-<LAND>.json` is zoals alle bestanden in www publiek bereikbaar. Een onvolledige download of plotselinge daling tot minder dan de helft vervangt de bestaande lijst niet.

De browser bewaart de lijst van het land en vraagt na 24 uur de lokale lijst opnieuw op. **↻** leest onmiddellijk de nieuwste lijst van Home Assistant. Dit start geen extra download van de wereldkaart. Bij netwerkproblemen blijft de vorige lijst bruikbaar.

Pas na een klik op **Toon op kaart** vraagt de module de contacten op met de bestaande leesopdracht `meshcore_chat/get_contacts`. Als dit mislukt, gebruikt de plugin de contacten die het paneel al heeft geladen. Er worden geen berichten verzonden, routes opgevraagd via de radio of instellingen opgeslagen.

De kaart gebruikt [OpenStreetMap](https://www.openstreetmap.org/copyright). De browser vraagt alleen bij bekende locaties kaarttegels op bij `tile.openstreetmap.org`. De kaartdienst ziet je IP-adres, de herkomst van de aanvraag en het opgevraagde kaartgebied. De plugin stuurt geen berichttekst, repeatersleutels of namen naar de kaartdienst. Zonder internet kunnen de kaarttegels ontbreken.

De knop gebruikt interne onderdelen van MeshCore Chat 0.6.0. Na een update kan aanpassing nodig zijn. Ontbreekt de knop, controleer de versie en kijk of de URL `/local/meshcore-repeaterkaart.js?v=1.4.0` op je eigen Home Assistant het script opent.

Om deze versie te verwijderen haal je het pakketbestand en eventuele expliciete verwijzing naar dat pakket weg. Controleer de configuratie en herstart Home Assistant. Verwijder daarna alleen de bijbehorende JS-, Python- en gegenereerde kaartbestanden.

## Frequenties en afstanden

De [Portugese naamgenerator](https://www.meshcore.pt/pt/tools/namegen) is de basis voor de naamcodes. R4 en G4/8 wijzen op 433 MHz, R8 en G8/4 op 868 MHz. /O wijst op zonnevoeding of onafhankelijk gebruik, /B op batterij en /M op mobiel. Bij /0 (nul) blijft de bandcode geldig en de voeding onbekend. Dit zijn aanwijzingen uit namen, geen metingen.

Alleen een geïdentificeerde stap tussen twee gelijke herkenbare banden krijgt bij ontbrekende code een afgeleide band. Tegenstrijdige of onvoldoende gegevens blijven grijs. Een vermoedelijke bridge vereist complementaire opeenvolgende gateways op maximaal 100 m met dezelfde basisnaam of vrijwel dezelfde positie (maximaal 15 m). Oranje groepen bevatten minstens één bridgezijde. Inzoomen splitst groepen. De individuele bolletjes tonen de band per zijde.

De afstanden zijn schattingen tussen opeenvolgende bekende punten. De langste verbinding sluit bridges uit. Ontbrekende trajecten tellen niet mee. De schakelaar wordt per browser bewaard.


## English quick start

This Dutch-language add-on extends MeshCore Chat 0.6.0. Back up your Home Assistant configuration. Extract the release ZIP, merge its `www` and `packages` folders into `/config` and copy `meshcore_kaart.py` to `/config`. Enable packages as shown above if needed. Validate the configuration, restart Home Assistant and reload the browser. Select a message with a recorded route and choose **Toon op kaart**. Automatic detection requires paired MeshCore latitude and longitude sensors. Open **Landen**, select extra countries and press **Opslaan**. This shared setting also works without GPS. Allow up to 15 minutes, then refresh the map. OpenStreetMap receives tile requests and the public MeshCore service receives the server's IP. Frequency labels are estimates based on Portuguese naming conventions.

## Ontwikkeling

Gebruik Python 3.11+ en Node.js 20+ in de projectmap. De build haalt bij de eerste uitvoering Leaflet 1.9.4 en country-coder 6.0.0 op uit het npm-register en controleert de SHA-256-hashes. De licentieteksten van beide afhankelijkheden zitten in het pakket. De afbeeldingen, berichten en contacten van gebruikers horen niet in de repository.

```sh
python build.py
node tests/routes.mjs
node tests/country.mjs
node tests/bands.mjs
python -m pip install Jinja2 PyYAML
python tests/sync.py
```

De optionele browsertest gebruikt Python Playwright, Microsoft Edge en het bestand `.test/meshcore-chat-panel.js` van MeshCore Chat 0.6.0. Voer `python tests/browser.py` uit na de build. De test simuleert een 503-fout om de lokale terugval te controleren. Het paneel wordt niet meegeleverd.

## Licentie

De eigen broncode valt onder de [MIT-licentie](LICENSE). Leaflet en country-coder hebben eigen licenties die bij de download zijn inbegrepen.
