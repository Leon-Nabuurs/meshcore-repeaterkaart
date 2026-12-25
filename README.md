# MeshCore Repeaterkaart for Home Assistant

[Download v1.5.0](https://github.com/Leon-Nabuurs/meshcore-repeaterkaart/releases/download/v1.5.0/MeshCore-Repeaterkaart-1.5.0.zip) · [Installation](#installation) · [Nederlandse handleiding](README.nl.md) · [Changelog](CHANGELOG.md)

Open a received message in [MeshCore Chat 0.6.0](https://github.com/mwolter805/meshcore-ha-chat/tree/v0.6.0) and choose **Show on map**. Follow the repeater hops in order, check which stations are in your contacts and see estimated distances and frequency bands. Add neighbouring countries for routes across borders.

## Languages

The message action and map use the current Home Assistant user's language. English, Nederlands, Português, Español, Deutsch and Français are available. Regional variants such as `pt-BR` use the corresponding base language. Other languages fall back to English. Reopen the message menu after changing language.

Country names, dates and distance formatting use the selected locale. Station names and place names printed on map tiles stay as supplied. The YAML helper, sensor names and server diagnostics retain their Dutch labels across installations.

## Installation

You need a working MeshCore Chat sidebar with a connected radio, access to the Home Assistant configuration directory and a Home Assistant environment where [Command line](https://www.home-assistant.io/integrations/command_line/) can run `python3`. The installation uses a [configuration package](https://www.home-assistant.io/docs/configuration/packages/) and a [frontend module](https://www.home-assistant.io/integrations/frontend/). No additional Python packages or HACS installation are needed for normal use.

1. Back up your configuration. Download **MeshCore-Repeaterkaart-1.5.0.zip** from the [release](https://github.com/Leon-Nabuurs/meshcore-repeaterkaart/releases/tag/v1.5.0). The automatically generated source archives require a build first.
2. Extract the ZIP and copy the following three files. Merge folders with your existing configuration and keep unrelated files.

| File in the ZIP | Destination |
| --- | --- |
| `meshcore_kaart.py` | `/config/meshcore_kaart.py` |
| `www/meshcore-repeaterkaart.js` | `/config/www/meshcore-repeaterkaart.js` |
| `packages/meshcore_repeaterkaart.yaml` | `/config/packages/meshcore_repeaterkaart.yaml` |

3. If you already use `packages: !include_dir_named packages`, continue to step 4. Otherwise, add the following to `configuration.yaml`, keeping a single `homeassistant:` section.

```yaml
homeassistant:
  packages: !include_dir_named packages
```

If you use a different package directory, copy the YAML there. For `!include_dir_merge_named`, nest the package contents under a new `meshcore_repeaterkaart:` key. For explicitly named packages, add `meshcore_repeaterkaart: !include packages/meshcore_repeaterkaart.yaml` under `packages:`. Load the package once. It already registers the module. For paths other than `/config`, update the command in the package. Keep the script next to the `www` folder.

4. In **Developer tools → YAML**, check the configuration. Restart Home Assistant after a successful check and reload the browser or reopen the app.
5. Check **MeshCore openbare kaart** in **Developer tools → States**. The `countries` attribute lists each country, repeater count, status and last successful update. In MeshCore Chat, select a message with recorded repeater codes and choose **Show on map**.

### Upgrade

From **1.3.x or 1.4.x**, replace the three files, check the configuration, restart and reload the browser. The country helper retains its existing value. No language configuration is needed.

From **1.2.x**, also remove the old `/local/meshcore-repeaterkaart.js` entry from `frontend.extra_module_url` and any separate definition of the old sensor. Keep other modules and themes. Remove an empty module list if necessary.

## Countries

The automatic country comes from the selected companion's position. The server looks for matching sensor pairs such as `sensor.meshcore_abcdef_latitude_radio` and `sensor.meshcore_abcdef_longitude_radio`, where `abcdef` is the first six characters of the radio's public key. The suffix after latitude or longitude is optional. Check both readings are numeric decimal degrees. Renaming sensors can affect existing automations.

- Open **Countries**, select additional countries and choose **Save**. For example, add Spain if your companion is in Portugal. This setting applies to **all users and radios** on the server. The automatic country remains active.
- Allow up to 15 minutes for new lists, then tap **↻** or reopen the map. The refresh button reads the latest server files. The server checks for changes every 15 minutes and renews lists at 24 hours. Radios share a single download per update cycle.
- Clear extra countries and save to remove them from the selection. Old files remain until you delete them. The [text helper](https://www.home-assistant.io/integrations/input_text/) `input_text.meshcore_repeaterkaart_landen` also accepts comma-separated country codes such as `ES,FR` (up to 85 codes). Saving requires permission to edit the helper.
- Without a known location, manually selected countries still work. With neither a position nor extra countries, only local contacts are available. Simplified borders can be inaccurate near boundaries.

## Reading the map

- Choose a reception path if the same message arrived more than once. Numbers follow the recorded hop order. A hop count alone cannot identify repeaters. The sender and receiver only appear if included in the repeater list.
- Select a repeater name to zoom in, or a marker to highlight the list entry. Tap grouped markers to zoom in. **Full route** resets the view.
- **In contacts** means added to the radio. **Discovered** means seen by the radio. **Map only** comes from the public directory. Full public keys merge duplicate records. Local names and valid local positions take precedence. Short codes can match several repeaters. Choose a candidate or leave the hop unknown. Choices last until the map closes.
- A unique match is still an estimate. Locations can change after reception. Missing positions break the line. Distances sum known consecutive segments. The longest radio link excludes likely bridges.
- **Show frequencies** uses [Portuguese naming conventions](https://www.meshcore.pt/pt/tools/namegen). R4 and G4/8 indicate 433 MHz, R8 and G8/4 indicate 868 MHz. /O suggests solar or off-grid operation, /B battery and /M mobile. With /0 the band still counts and the power source stays unknown. The radio does not measure frequency per hop.
- A single unlabelled station between two known matching bands can inherit that band. Grey means unknown or conflicting information. Orange indicates a likely bridge between complementary gateways with matching site names within 100 m, or positions within 15 m. The frequency toggle is stored per browser.

## Privacy and troubleshooting

Home Assistant requests the [public MeshCore directory](https://map.meshcore.io/api/v1/nodes) without including your messages, contact keys or location in the request. The service sees the server IP. The script saves public repeater names, positions, types and keys by country. Files in `/config/www`, including `meshcore-repeaterkaart-<CC>.json`, are publicly accessible to anyone who can reach the server. Country lists are cached in the browser.

Opening the map requests contacts via the existing `meshcore_chat/get_contacts` command and falls back to loaded contacts when possible. The extension sends no radio messages. [OpenStreetMap](https://www.openstreetmap.org/copyright) receives tile requests and can see the browser IP and map area. Station names, keys and chat texts are not sent as tile parameters.

- **No action in the message menu** — check MeshCore Chat compatibility, reload the browser and verify `/local/meshcore-repeaterkaart.js?v=1.5.0` opens on your server. This extension relies on internal chat components that may change.
- **geen locatie** — no usable radio position or extra country was found. Check the sensor pair or add a country. The chat panel's position alone cannot trigger a server download.
- **controleer download** — inspect `countries`, internet connectivity and write access to `/config/www`. Failed or incomplete downloads keep the previous list when available. Without internet access, map tiles may be unavailable.
- **Uninstall** — remove this package and its explicit reference if present, check the configuration and restart. Remove the extension's script, module and generated country files.

## Development

Use Python 3.11+ and Node.js 20+. The build downloads pinned Leaflet and country-coder archives from npm when missing and verifies their SHA-256 hashes.

```sh
python build.py
node tests/i18n.mjs
node tests/routes.mjs
node tests/country.mjs
node tests/bands.mjs
python -m pip install Jinja2 PyYAML
python tests/sync.py
```

The optional `python tests/browser.py` test requires Playwright for Python, Microsoft Edge and the MeshCore Chat 0.6.0 panel at `.test/meshcore-chat-panel.js`. It simulates an HTTP 503 to exercise offline fallback. The chat panel is not distributed with this project.

## License

Original code is available under the [MIT license](LICENSE). The release includes the separate Leaflet and country-coder licenses.
