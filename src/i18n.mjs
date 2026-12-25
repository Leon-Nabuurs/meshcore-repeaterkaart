// Columns follow the language order below. Only bundled, static translations enter the dialog markup.
export const languages = ["en","nl","pt","es","de","fr"];
const translations = {
  show: ["Show on map","Toon op kaart","Mostrar no mapa","Mostrar en el mapa","Auf Karte zeigen","Afficher sur la carte"],
  noRoute: ["No repeater route available","Geen repeaterroute beschikbaar","Sem percurso de repetidores","No hay ruta de repetidores","Keine Repeater-Route verfügbar","Aucun trajet de relais disponible"],
  title: ["Repeater map","Repeaterkaart","Mapa de repetidores","Mapa de repetidores","Repeater-Karte","Carte des relais"],
  path: ["Reception path","Ontvangstroute","Percurso de receção","Ruta de recepción","Empfangsweg","Trajet de réception"],
  close: ["Close","Sluiten","Fechar","Cerrar","Schließen","Fermer"],
  bands: ["Show frequencies","Frequenties tonen","Mostrar frequências","Mostrar frecuencias","Frequenzen anzeigen","Afficher les fréquences"],
  estimate: ["Estimated","Geschat","Estimativa","Estimación","Geschätzt","Estimation"],
  countries: ["Countries","Landen","Países","Países","Länder","Pays"],
  shared: ["Extra countries for all users and radios","Extra landen voor alle gebruikers en radio’s","Países adicionais para todos os utilizadores e rádios","Países adicionales para todos los usuarios y radios","Zusätzliche Länder für alle Nutzer und Funkgeräte","Pays supplémentaires pour tous les utilisateurs et toutes les radios"],
  extra: ["Extra countries","Extra landen","Países adicionais","Países adicionales","Zusätzliche Länder","Pays supplémentaires"],
  save: ["Save","Opslaan","Guardar","Guardar","Speichern","Enregistrer"],
  legend: ["Legend","Legenda","Legenda","Leyenda","Legende","Légende"],
  bridge: ["Likely bridge","Vermoedelijke bridge","Ponte provável","Posible puente","Vermutliche Brücke","Passerelle probable"],
  mixed: ["Unknown or mixed group","Onbekend of gemengde groep","Desconhecido ou grupo misto","Desconocido o grupo mixto","Unbekannt oder gemischte Gruppe","Inconnu ou groupe mixte"],
  byName: ["Identified by name","Herkenbaar aan naam","Identificado pelo nome","Identificado por el nombre","Am Namen erkannt","Identifié par le nom"],
  byNeighbors: ["Inferred from neighbours","Afgeleid uit buren","Inferido pelos vizinhos","Deducido de los nodos vecinos","Aus Nachbarn abgeleitet","Déduit des relais voisins"],
  explain: ["The radio does not measure frequency per hop. Tap a group to zoom in.","De radio meet geen frequentie per stap. Tik op een groep om in te zoomen.","O rádio não mede a frequência de cada salto. Toque num grupo para ampliar.","La radio no mide la frecuencia de cada salto. Toca un grupo para ampliar.","Das Funkgerät misst die Frequenz je Abschnitt nicht. Zum Vergrößern eine Gruppe antippen.","La radio ne mesure pas la fréquence de chaque saut. Touchez un groupe pour zoomer."],
  map: ["Map","Landkaart","Mapa","Mapa","Karte","Carte"],
  fit: ["Full route","Hele route","Percurso completo","Ruta completa","Gesamte Route","Trajet complet"],
  loading: ["Loading repeaters…","Repeaters ophalen…","A carregar repetidores…","Cargando repetidores…","Repeater werden geladen…","Chargement des relais…"],
  tiles: ["Map tiles unavailable","Kaarttegels niet beschikbaar","Mapa base indisponível","Mapa base no disponible","Kartenkacheln nicht verfügbar","Fond de carte indisponible"],
  refresh: ["Refresh public map","Openbare kaart vernieuwen","Atualizar mapa público","Actualizar mapa público","Öffentliche Karte aktualisieren","Actualiser la carte publique"],
  ordered: ["Repeaters in message order","Repeaters in berichtvolgorde","Repetidores por ordem da mensagem","Repetidores en el orden del mensaje","Repeater in Nachrichtenreihenfolge","Relais dans l’ordre du message"],
  route: ["Route","Route","Percurso","Ruta","Route","Trajet"],
  zoomIn: ["Zoom in","Inzoomen","Ampliar","Acercar","Vergrößern","Zoom avant"],
  zoomOut: ["Zoom out","Uitzoomen","Reduzir","Alejar","Verkleinern","Zoom arrière"],
  hop: ["hop","hop","salto","salto","Abschnitt","saut"],
  hops: ["hops","hops","saltos","saltos","Abschnitte","sauts"],
  bridges: ["likely bridges","vermoedelijke bridges","pontes prováveis","posibles puentes","vermutliche Brücken","passerelles probables"],
  incomplete: ["incomplete","onvolledig","incompleto","incompleta","unvollständig","incomplet"],
  unknown: ["Unknown","Onbekend","Desconhecido","Desconocido","Unbekannt","Inconnu"],
  link: ["Bridge","Bridge","Ponte","Puente","Brücke","Passerelle"],
  longest: ["Longest radio link","Langste radioverbinding","Ligação de rádio mais longa","Enlace de radio más largo","Längste Funkstrecke","Liaison radio la plus longue"],
  missing: ["without distance","zonder afstand","sem distância","sin distancia","ohne Entfernung","sans distance"],
  summary: ["{0} of {1} on map · {2} in contacts","{0} van {1} op de kaart · {2} in contacten","{0} de {1} no mapa · {2} nos contactos","{0} de {1} en el mapa · {2} en contactos","{0} von {1} auf der Karte · {2} in Kontakten","{0} sur {1} sur la carte · {2} dans les contacts"],
  empty: ["No unique locations. Check the repeater list.","Geen eenduidige locaties. Bekijk de repeaterlijst.","Sem localizações inequívocas. Consulte a lista de repetidores.","No hay ubicaciones inequívocas. Consulta la lista de repetidores.","Keine eindeutigen Standorte. Prüfe die Repeater-Liste.","Aucune position certaine. Consultez la liste des relais."],
  many: ["Multiple repeaters","Meerdere repeaters","Vários repetidores","Varios repetidores","Mehrere Repeater","Plusieurs relais"],
  unknownNode: ["Unknown repeater","Onbekende repeater","Repetidor desconhecido","Repetidor desconocido","Unbekannter Repeater","Relais inconnu"],
  noLocation: ["No location","Geen locatie","Sem localização","Sin ubicación","Kein Standort","Sans position"],
  choose: ["Choose a repeater","Kies een repeater","Escolha um repetidor","Elige un repetidor","Repeater auswählen","Choisir un relais"],
  noMatch: ["No match","Geen overeenkomst","Sem correspondência","Sin coincidencias","Kein Treffer","Aucune correspondance"],
  from: ["From","Vanaf","De","Desde","Von","Depuis"],
  distance: ["Distance unknown","afstand onbekend","distância desconhecida","distancia desconocida","Entfernung unbekannt","distance inconnue"],
  band: ["Band unknown","band onbekend","banda desconhecida","banda desconocida","Band unbekannt","bande inconnue"],
  pick: ["Choose repeater for hop","Repeater kiezen voor stap","Escolher repetidor para o salto","Elegir repetidor para el salto","Repeater wählen für Abschnitt","Choisir un relais pour le saut"],
  leave: ["Leave unknown","Onbekend laten","Manter desconhecido","Dejar sin identificar","Unbekannt lassen","Laisser inconnu"],
  cached: ["Cached contacts","contacten uit geheugen","contactos em cache","contactos en caché","gespeicherte Kontakte","contacts en cache"],
  noContacts: ["Contacts unavailable","contacten niet beschikbaar","contactos indisponíveis","contactos no disponibles","Kontakte nicht verfügbar","contacts indisponibles"],
  automatic: ["Automatic","Automatisch","Automático","Automático","Automatisch","Automatique"],
  noCountry: ["Companion country unknown","Land van companion onbekend","País do companion desconhecido","País del companion desconocido","Land des Companion unbekannt","Pays du companion inconnu"],
  limit: ["Select up to 85 countries.","Kies maximaal 85 landen.","Escolha até 85 países.","Elige hasta 85 países.","Wähle maximal 85 Länder.","Sélectionnez 85 pays au maximum."],
  saved: ["Saved. Allow 15 min for new lists, then tap ↻.","Opgeslagen. Nieuwe lijsten binnen 15 min. Gebruik daarna ↻.","Guardado. Aguarde 15 min pelas listas e toque em ↻.","Guardado. Espera 15 min para las listas y pulsa ↻.","Gespeichert. Warte bis zu 15 Min. auf neue Listen und tippe auf ↻.","Enregistré. Attendez 15 min pour les listes, puis touchez ↻."],
  failed: ["Could not save. Check permissions for the MeshCore country helper.","Opslaan mislukt. Controleer je rechten voor MeshCore extra landen.","Falha ao guardar. Verifique as permissões do auxiliar de países MeshCore.","No se pudo guardar. Revisa los permisos del ayudante de países MeshCore.","Speichern fehlgeschlagen. Prüfe die Rechte für den MeshCore-Länderhelfer.","Échec de l’enregistrement. Vérifiez vos droits sur l’assistant de pays MeshCore."],
  local: ["Local only","alleen lokaal","apenas local","solo local","nur lokal","local uniquement"],
  one: ["repeater","repeater","repetidor","repetidor","Repeater","relais"],
  manyCount: ["repeaters","repeaters","repetidores","repetidores","Repeater","relais"],
  cachedMap: ["Cached map","bewaarde kaart","mapa guardado","mapa guardado","gespeicherte Karte","carte en cache"],
  noList: ["List unavailable","lijst niet beschikbaar","lista indisponível","lista no disponible","Liste nicht verfügbar","liste indisponible"],
  error: ["Could not draw the map.","De kaart kon niet worden getekend.","Não foi possível apresentar o mapa.","No se pudo mostrar el mapa.","Karte konnte nicht angezeigt werden.","Impossible d’afficher la carte."],
  contact: ["In contacts","In contacten","Nos contactos","En contactos","In Kontakten","Dans les contacts"],
  discovered: ["Discovered","Ontdekt","Descoberto","Descubierto","Entdeckt","Découvert"],
  publicOnly: ["Map only","Alleen op kaart","Só no mapa","Solo en el mapa","Nur auf Karte","Carte uniquement"],
  gateway: ["Gateway","Gateway","Gateway","Pasarela","Gateway","Passerelle"],
  repeater: ["Repeater","Repeater","Repetidor","Repetidor","Repeater","Relais"],
  type: ["Unknown type","Type onbekend","Tipo desconhecido","Tipo desconocido","Typ unbekannt","Type inconnu"],
  solar: ["likely solar/off-grid","vermoedelijk zonnevoeding/off-grid","provavelmente solar/autónomo","probablemente solar/autónomo","vermutlich Solar/Inselbetrieb","probablement solaire/autonome"],
  battery: ["likely battery","vermoedelijk batterij","provavelmente a bateria","probablemente con batería","vermutlich Batterie","probablement sur batterie"],
  mobile: ["mobile","mobiel","móvel","móvil","mobil","mobile"],
  identified: ["Identified","Herkenbaar","Identificado","Identificado","Erkannt","Identifié"],
  code: ["Name code","Naamcode","Código do nome","Código del nombre","Namenscode","Code du nom"],
  side: ["first digit indicates the side","eerste cijfer bepaalt de zijde","o primeiro algarismo indica o lado","el primer dígito indica el lado","erste Ziffer bestimmt die Seite","le premier chiffre indique le côté"],
  conflict: ["Conflicting name codes","Tegenstrijdige naamcodes","Códigos contraditórios","Códigos contradictorios","Widersprüchliche Namenscodes","Codes contradictoires"],
  noCode: ["No recognised band code","Geen herkenbare bandcode","Sem código de banda reconhecido","Sin código de banda reconocido","Kein Bandcode erkannt","Aucun code de bande reconnu"],
  candidates: ["Multiple candidates","Meerdere kandidaten","Vários candidatos","Varios candidatos","Mehrere Kandidaten","Plusieurs candidats"],
  inferred: ["Inferred","Afgeleid","Inferido","Deducido","Abgeleitet","Déduit"],
  neighbors: ["Both adjacent names indicate the same band","Beide aangrenzende naamcodes wijzen op dezelfde band","Os nomes adjacentes indicam a mesma banda","Los nombres adyacentes indican la misma banda","Beide Nachbarn weisen auf dasselbe Band hin","Les deux relais voisins indiquent la même bande"],
};

export const dictionaries = languages.map((_,i)=>Object.fromEntries(
  Object.entries(translations).map(([key,row])=>[key,row[i]])
));

export function localization(hass) {
  const requested = String(hass?.locale?.language || hass?.language || "en").replace(/_/g,"-");
  const base = requested.split("-")[0].toLowerCase();
  const language = languages.includes(base) ? base : "en";
  let locale = language;
  try {
    if (language === base) locale = Intl.getCanonicalLocales(requested)[0] || language;
  } catch { /* Invalid regional tag. Keep the supported base language. */ }
  return {language, locale, t:dictionaries[languages.indexOf(language)]};
}
