"""Run from the repository root after build.py."""
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import io, json, shlex, sys
import jinja2, yaml

sys.path.insert(0,str(Path.cwd()))
import meshcore_kaart as m

config=yaml.safe_load(Path("meshcore_repeaterkaart.yaml").read_text())
sensor=config["command_line"][0]["sensor"]
class States:
    def __init__(self, values):
        self.sensor=[SimpleNamespace(entity_id=k,state=v) for k,v in values.items() if k.startswith("sensor.")]
        self.values=values
    def __call__(self,key):
        return self.values.get(key,"unknown")

def numeric(s):
    try:
        return m.math.isfinite(float(s))
    except ValueError:
        return False

def args(values):
    rendered=jinja2.Environment(undefined=jinja2.StrictUndefined).from_string(sensor["command"]).render(
        states=States(values),is_number=numeric)
    command=shlex.split(rendered)
    assert command[:2]==["python3","/config/meshcore_kaart.py"]
    return command[2:]

states={"sensor.meshcore_aaaaaa_latitude_one":"52.36",
        "sensor.meshcore_aaaaaa_longitude_one":"4.90",
        "sensor.meshcore_bbbbbb_latitude":"37.06",
        "sensor.meshcore_bbbbbb_longitude":"-8.09",
        "sensor.meshcore_cccccc_latitude_test":"unknown",
        "sensor.meshcore_dddddd_latitude_test":"52",
        "sensor.meshcore_dddddd_longitude_test":"unavailable"}
assert args(states)==["52.36","4.9","37.06","-8.09"]
calls=[]
def fetch(codes):
    calls.append(codes)
    sample=[dict(public_key=k*64,adv_lat=y,adv_lon=x,type=2)
            for k,y,x in [("A",52.36,4.90),("B",37.06,-8.09),("C",40.42,-3.7)]]
    return m.select_nodes(io.StringIO(json.dumps(sample)),codes)

with TemporaryDirectory() as d:
    folder=Path(d)
    for position in [args({}),["0","0"],["nan","10"]]:
        assert m.synchronize(folder,position,fetch)["status"]=="geen locatie"
    assert not calls
    for _ in range(2):
        data=m.synchronize(folder,args(states)*2,fetch)
        assert data["count"]==2
        assert [x["country"] for x in data["countries"]]==["NL","PT"]
    assert calls==[{"PT","NL"}]
    for p in folder.glob("*.json"):
        data=json.loads(p.read_text())
        data["time"]=0
        p.write_text(json.dumps(data))
    def fail(codes):
        calls.append(codes)
        raise OSError()
    data=m.synchronize(folder,args(states),fail)
    assert data["status"]=="controleer download" and data["count"]==2 and len(calls)==2
    assert all(json.loads(p.read_text())["time"]==0 for p in folder.glob("*.json"))
print("YAML, location detection, multi-country sync and fallback OK")

helper="input_text.meshcore_repeaterkaart_landen"
with TemporaryDirectory() as d:
    calls.clear()
    coords=args({**states,helper:" es, PT,ES,XX,x;xx, $X "})
    assert coords==args(states)+["ES","PT","ES","XX"]
    report=m.synchronize(Path(d),coords,fetch)
    assert calls==[{"NL","PT","ES"}] and report["count"]==3
    assert m.synchronize(Path(d),args({helper:"ES"}),fetch)["count"]==1
    assert m.synchronize(Path(d),args({helper:""}),fetch)["count"]==0
print("Additional countries OK")
