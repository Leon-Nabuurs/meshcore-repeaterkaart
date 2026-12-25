# 1.5.0

- The message action and route map follow the Home Assistant user's language. Dutch, English, Portuguese, Spanish, German and French are supported, with English as the fallback.
- Localised country names, distances, dates, map controls, frequency explanations and accessibility labels.
- English and Dutch installation guides are included in the ZIP.
- Replace the three installation files and restart after validating your configuration. Extra country selections remain shared.

# 1.4.0

- Voeg landen toe via **Toon op kaart → Landen**. De keuze wordt gedeeld via Home Assistant en werkt ook zonder GPS.
- Combineer openbare kaarten en lokale contacten voor routes over de grens. Bij dubbele korte codes toont de keuzelijst ook de beschikbare landcodes.
- De kaart toont per land de beschikbaarheid en gebruikt bij een storing eerder opgeslagen gegevens.
- Vervang voor deze update zowel het YAML-pakket als het Python-script en de JavaScript-module.

# 1.3.0

- De installatie gebruikt één Home Assistant-package voor de frontend en de sensor.
- Automatische detectie van MeshCore-sensorparen vervangt vaste apparaatnamen en het standaardland.
- Meerdere landen delen een download. Per land blijft de laatste geldige lijst beschikbaar.
- De sensor controleert elke 15 minuten op locatie en vernieuwt lijsten vanaf 24 uur oud.
- Bevat de herkenning van R8/0 en R4/0 uit 1.2.1. De nul geeft geen informatie over de voeding.

Zie README.md voor installatie en migratie vanaf 1.2.x.
