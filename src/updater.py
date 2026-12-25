"""Daily public MeshCore country snapshot for Home Assistant."""
import gzip
import io
import json
import math
import os
from pathlib import Path
import re
import sys
import tempfile
import time
from urllib.request import Request, urlopen

API = "https://map.meshcore.io/api/v1/nodes"
BORDERS = []  # build: replace with country-coder polygons


def inside(x, y, ring):
    result = False
    a, b = ring[-1]
    for c, d in ring:
        if (b > y) != (d > y) and x < (c-a)*(y-b)/(d-b)+a:
            result = not result
        a, b = c, d
    return result


def locate(x, y, borders):
    for code, (west, south, east, north), rings in borders:
        if west <= x <= east and south <= y <= north:
            if inside(x, y, rings[0]) and not any(inside(x,y,r) for r in rings[1:]):
                return code
    return None


def records(stream):
    # Bound memory on small HA machines. Accept only complete JSON arrays.
    parser = json.JSONDecoder()
    buf = ""
    size = 0
    def fill():
        nonlocal buf, size
        block = stream.read(65536)
        if not block:
            return False
        size += len(block)
        if len(buf) > 1024*1024 or size > 200*1024*1024:
            raise ValueError("Invalid response size")
        buf += block
        return True
    def next_token():
        nonlocal buf
        buf = buf.lstrip()
        while not buf and fill():
            buf = buf.lstrip()
        if not buf:
            raise ValueError("Incomplete MeshCore data")
        return buf[0]
    if next_token() != "[":
        raise ValueError("Expected MeshCore array")
    buf = buf[1:]
    if next_token() == "]":
        raise ValueError("Empty MeshCore array")
    while True:
        if next_token() != "{":
            raise ValueError("Missing MeshCore record")
        while True:
            try:
                entry, end = parser.raw_decode(buf)
                break
            except json.JSONDecodeError:
                if not fill():
                    raise
        buf = buf[end:]
        yield entry
        token = next_token()
        buf = buf[1:]
        if token == "]":
            if buf.strip() or stream.read(1).strip():
                raise ValueError("Trailing data")
            return
        if token != ",":
            raise ValueError("Invalid MeshCore record")


def select_nodes(stream, codes):
    borders = [p for p in BORDERS if p[0] in codes]
    result = {code:{} for code in codes}
    for item in records(stream):
        key = item.get("public_key")
        if item.get("type") != 2 or not isinstance(key,str) or not re.fullmatch("[a-fA-F0-9]{64}",key):
            continue
        try:
            lat, lon = float(item["adv_lat"]), float(item["adv_lon"])
        except (KeyError, TypeError, ValueError):
            continue
        if not (math.isfinite(lat) and math.isfinite(lon) and (lat or lon)):
            continue
        code = locate(lon,lat,borders)
        if not code:
            continue
        result[code][key.upper()] = dict(type=2, public_key=key.upper(), adv_lat=lat, adv_lon=lon,
                                   adv_name=str(item.get("adv_name") or key[:12])[:128])
    return {code:list(group.values()) for code,group in result.items()}


def fetch_nodes(codes):
    req = Request(API, headers={"Accept-Encoding":"gzip", "User-Agent":"MeshCore-Repeaterkaart/1.4.0"})
    with urlopen(req, timeout=40) as response:
        if response.status != 200:
            raise ValueError("Unexpected status")
        stream = gzip.GzipFile(fileobj=response) if response.headers.get("Content-Encoding") == "gzip" else response
        with io.TextIOWrapper(stream, encoding="utf-8-sig") as text:
            return select_nodes(text,codes)


def save(target, snapshot):
    with tempfile.NamedTemporaryFile("w", dir=target.parent, encoding="utf-8", delete=False) as out:
        temporary = Path(out.name)
        json.dump(snapshot, out, ensure_ascii=False, separators=(",",":"))
    try:
        os.replace(temporary,target)
    finally:
        temporary.unlink(missing_ok=True)


def update(folder, code, fetch):
    target = folder / ("meshcore-repeaterkaart-" + code + ".json")
    old = None
    try:
        old = json.loads(target.read_text(encoding="utf-8"))
        if old.get("country") != code or not old.get("nodes") or not isinstance(old.get("time"),int):
            old = None
    except (OSError,ValueError,AttributeError):
        old = None
    status = "bewaard"
    data = old
    if not old or not 0 <= time.time()-old["time"]/1000 < 24*3600:
        try:
            nodes = fetch(code)
            if not nodes or (old and len(nodes) < len(old["nodes"])/2):
                raise ValueError("Unexpectedly few repeaters")
            data = dict(country=code,time=int(time.time()*1000),nodes=nodes)
            save(target, data)
            status = "bijgewerkt"
        except Exception as exc:
            data = old
            status = "mislukt (" + type(exc).__name__ + ")"
    return dict(count=len(data["nodes"]) if data else 0, country=code, status=status,
                updated=time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime(data["time"]/1000)) if data else None)



def synchronize(folder, args, fetch=fetch_nodes):
    supported = {row[0] for row in BORDERS}
    countries = {arg for arg in args if re.fullmatch("[A-Z]{2}",arg) and arg in supported}
    args = [arg for arg in args if not re.fullmatch("[A-Z]{2}",arg)]
    for a,b in zip(args[::2], args[1::2]):
        try:
            lat,lon = float(a),float(b)
        except ValueError:
            continue
        if abs(lat)<=85.051129 and abs(lon)<=180 and (lat or lon):
            code = locate(lon,lat,BORDERS)
            if code and re.fullmatch("[A-Z]{2}", code):
                countries.add(code)
    # Share a single streamed response across all radios, including failed requests.
    batch = None
    def load(code):
        nonlocal batch
        if batch is None:
            batch = {}
            batch = fetch(countries)
        return batch.get(code, [])
    details = [update(folder,c,load) for c in sorted(countries)]
    return dict(count=sum(d["count"] for d in details), countries=details,
                status="geen locatie" if not details else
                "controleer download" if any(d["status"].startswith("mislukt") for d in details)
                else "ok")


if __name__ == "__main__":
    print(json.dumps(synchronize(Path(__file__).resolve().parent / "www",sys.argv[1:])))
