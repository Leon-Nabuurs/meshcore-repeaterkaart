"""Build the single Home Assistant module from pinned, local Leaflet sources."""
import hashlib
import json
from pathlib import Path
import tarfile
import zipfile

from urllib.request import urlopen

def dependency(path, url):
    if not path.exists():
        with urlopen(url, timeout=60) as response:
            path.write_bytes(response.read())

archive = Path("leaflet-1.9.4.tgz")
dependency(archive,"https://registry.npmjs.org/leaflet/-/leaflet-1.9.4.tgz")
if hashlib.sha256(archive.read_bytes()).hexdigest() != "84c65a256e50657896f54c33bd857b6849ebe94c817803be818bf32a3dde0b77":
    raise ValueError("Unexpected Leaflet archive")
with tarfile.open(archive) as tar:
    def source(name):
        return tar.extractfile("package/" + name).read().decode("utf-8")
    leaflet = source("dist/leaflet-src.esm.js").split("\nexport {")[0]
    styles = source("dist/leaflet.css")
    license_text = source("LICENSE")

def read(path):
    return Path(path).read_text(encoding="utf-8")

countries = Path("rapideditor-country-coder-6.0.0.tgz")
dependency(countries,"https://registry.npmjs.org/@rapideditor/country-coder/-/country-coder-6.0.0.tgz")
if hashlib.sha256(countries.read_bytes()).hexdigest() != "86ce4bbef2cf9a2978e6cdf80eb21f43465b79f614c39083ce7316171c19f25d":
    raise ValueError("Unexpected country-coder archive")
with tarfile.open(countries) as tar:
    borders = json.loads(source("src/data/borders.json"))["features"]
    country_license = source("LICENSE.md")

polygons = []
for feature in borders:
    props, geo = feature["properties"], feature["geometry"]
    code = props.get("iso1A2") or props.get("country")
    if not code or not geo:
        continue
    for polygon in geo["coordinates"]:
        xs, ys = zip(*polygon[0])
        polygons.append([code, [min(xs), min(ys), max(xs), max(ys)], polygon])
geometry = json.dumps(polygons, separators=(",", ":"))
Path(".test").mkdir(exist_ok=True)
Path(".test/borders.json").write_text(geometry, encoding="utf-8")
updater = Path("meshcore_kaart.py")
updater.write_text(read("src/updater.py").replace("BORDERS = []", "BORDERS = " + geometry) +
                   "\n" + "\n".join("# " + l for l in country_license.splitlines()) + "\n", encoding="utf-8")

# Use a private scope, avoiding both window.L and Leaflet initialization on unrelated HA pages.
module = "\n".join([
    "/*! MeshCore Repeaterkaart 1.5.0 | Leaflet 1.9.4\n" + license_text + "*/",
    "/*! Borders from @rapideditor/country-coder 6.0.0\n" + country_license + "*/",
    "function loadBorders() { return " + geometry + "; }",
    "const mapStyles = " + json.dumps(styles + "\n" + read("src/map.css")) + ";",
    "let library; function getLeaflet() { if (library) return library; return library = (function () {",
    leaflet,
    "return {map:createMap,control,tileLayer,layerGroup,polyline,divIcon,marker}; })(); }",
    read("src/i18n.mjs"), read("src/bands.mjs").split("\n", 1)[1], read("src/routes.mjs"),
    read("src/public-map.mjs").split("\n", 2)[2], read("src/plugin.js")
])
out = Path("meshcore-repeaterkaart.js")
out.write_text(module, encoding="utf-8")
with zipfile.ZipFile("MeshCore-Repeaterkaart-1.5.0.zip", "w", zipfile.ZIP_DEFLATED) as package:
    package.write(out, "www/" + out.name)
    package.write(updater)
    package.write("meshcore_repeaterkaart.yaml", "packages/meshcore_repeaterkaart.yaml")
    if Path("README.md").exists():
        package.write("README.md")
    package.writestr("Leaflet-LICENSE.txt", license_text)
    package.writestr("country-coder-LICENSE.txt", country_license)
    package.write("README.nl.md")
    package.write("CHANGELOG.md")
    package.write("LICENSE")
